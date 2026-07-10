-- Triggers de validação de concorrência e conflitos de horários

CREATE OR REPLACE FUNCTION fn_verificar_conflito_horario()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_slot_novo           slot_agendamento%ROWTYPE;
    v_monitor_id          UUID;
    v_conflito_id         UUID;
BEGIN
    -- 1. Recupera os dados do slot que está sendo agendado
    SELECT * INTO v_slot_novo
    FROM slot_agendamento
    WHERE id = NEW.slot_id;

    -- 2. Identifica o monitor dono do slot
    SELECT om.monitor_id INTO v_monitor_id
    FROM oferta_monitoria om
    WHERE om.id = v_slot_novo.oferta_monitoria_id;

    -- 3. Verifica se o monitor já tem algum agendamento CONFIRMADO
    --    que se sobreponha ao horário do novo slot.
    --    Critério de sobreposição: slots se sobrepõem se o início de um
    --    é anterior ao fim do outro, e vice-versa.
    SELECT a.id INTO v_conflito_id
    FROM agendamento a
        INNER JOIN slot_agendamento sa ON a.slot_id = sa.id
        INNER JOIN oferta_monitoria om ON sa.oferta_monitoria_id = om.id
    WHERE
        om.monitor_id = v_monitor_id
        AND a.status = 'CONFIRMADO'
        AND a.id != NEW.id  -- Não compara consigo mesmo (em caso de UPDATE)
        AND sa.data_hora_inicio < v_slot_novo.data_hora_fim
        AND sa.data_hora_fim    > v_slot_novo.data_hora_inicio
    LIMIT 1;

    -- 4. Se encontrou conflito, aborta a operação
    IF FOUND THEN
        RAISE EXCEPTION
            'CONFLITO_HORARIO: O monitor já possui um agendamento confirmado (%) '
            'no período de % a %. Operação cancelada.',
            v_conflito_id,
            v_slot_novo.data_hora_inicio,
            v_slot_novo.data_hora_fim
            USING ERRCODE = 'P0010';
    END IF;

    -- 5. Verifica também se o slot ainda está disponível
    IF v_slot_novo.disponivel = FALSE THEN
        RAISE EXCEPTION
            'SLOT_INDISPONIVEL: O slot % não está mais disponível para agendamento.',
            NEW.slot_id
            USING ERRCODE = 'P0011';
    END IF;

    -- 6. Tudo certo — permite a inserção
    RETURN NEW;
END;
$$;

-- Criação do Trigger vinculado à tabela agendamento
CREATE OR REPLACE TRIGGER tg_verificar_conflito_horario
    BEFORE INSERT ON agendamento
    FOR EACH ROW
    EXECUTE FUNCTION fn_verificar_conflito_horario();

COMMENT ON TRIGGER tg_verificar_conflito_horario ON agendamento IS
'Trigger BEFORE INSERT que valida conflito de horário do monitor antes de registrar um agendamento. Também verifica se o slot ainda está disponível. Garante integridade temporal dos agendamentos.';

COMMENT ON FUNCTION fn_verificar_conflito_horario IS
'Função de suporte ao trigger tg_verificar_conflito_horario. Verifica sobreposição de horários de agendamentos CONFIRMADOS para o mesmo monitor.';
