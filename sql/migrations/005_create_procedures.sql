--duas procedures armazenadas, uma para confirmar e outra para negar os agendamentos
--nada de errado quando daus pessoas tentam fazer algo ao mesmo tempo

--CONFIRMAR
CREATE OR REPLACE PROCEDURE sp_confirmar_agendamento(
    p_agendamento_id    UUID, --id do agendamento
    p_monitor_id        UUID, --id do monitor
    p_mensagem_monitor  TEXT DEFAULT NULL --mensagem do monitor
)
LANGUAGE plpgsql
AS $$
DECLARE  
    v_agendamento       agendamento%ROWTYPE; --variavel do tamanho inteiro de uma lnha pra poder guardar o agendamento completo
    v_slot_monitor_id   UUID;
BEGIN
   
    SELECT * INTO v_agendamento
    FROM agendamento
    WHERE id = p_agendamento_id
    FOR UPDATE;

   --checagem se o agendamento existe
    IF NOT FOUND THEN
        RAISE EXCEPTION 'AGENDAMENTO_NAO_ENCONTRADO: Agendamento % não existe.', p_agendamento_id
            USING ERRCODE = 'P0001';
    END IF;

   --checagem de status é diferente de pendente
    IF v_agendamento.status != 'PENDENTE' THEN
        RAISE EXCEPTION 'STATUS_INVALIDO: Agendamento % está com status %, não pode ser confirmado.',
            p_agendamento_id, v_agendamento.status
            USING ERRCODE = 'P0002';
    END IF;

   --descobre quem é o monitor por horario
    SELECT om.monitor_id INTO v_slot_monitor_id
    FROM slot_agendamento sa
        INNER JOIN oferta_monitoria om ON sa.oferta_monitoria_id = om.id
    WHERE sa.id = v_agendamento.slot_id;

    IF v_slot_monitor_id != p_monitor_id THEN
        RAISE EXCEPTION 'ACESSO_NEGADO: Monitor % não é o responsável por este agendamento.', p_monitor_id
            USING ERRCODE = 'P0003';
    END IF;

    --como o monitor confirmou o agendamento, aquele horario especifico nao esta mais livre
    UPDATE agendamento
    SET
        status           = 'CONFIRMADO',
        mensagem_monitor = p_mensagem_monitor,
        respondido_em    = NOW(),
        updated_at       = NOW()
    WHERE id = p_agendamento_id;

    
    UPDATE slot_agendamento
    SET disponivel = FALSE
    WHERE id = v_agendamento.slot_id;

    RAISE NOTICE 'Agendamento % confirmado com sucesso pelo monitor %.', p_agendamento_id, p_monitor_id;


--tratamento de erros: se qualquer coisa falhar ele nao salva no banco
EXCEPTION
    WHEN OTHERS THEN
        RAISE; 
END;
$$;

COMMENT ON PROCEDURE sp_confirmar_agendamento IS
'Confirma um agendamento individual. Valida existência, status PENDENTE, autoridade do monitor e executa as atualizações de forma atômica. Lança exceções customizadas para erros de negócio.';

--RECUSAR 
CREATE OR REPLACE PROCEDURE sp_recusar_agendamento(
    p_agendamento_id    UUID,
    p_monitor_id        UUID,
    p_mensagem_monitor  TEXT DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_agendamento       agendamento%ROWTYPE;
    v_slot_monitor_id   UUID;
BEGIN
    SELECT * INTO v_agendamento
    FROM agendamento
    WHERE id = p_agendamento_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'AGENDAMENTO_NAO_ENCONTRADO: Agendamento % não existe.', p_agendamento_id
            USING ERRCODE = 'P0001';
    END IF;

    IF v_agendamento.status != 'PENDENTE' THEN
        RAISE EXCEPTION 'STATUS_INVALIDO: Só é possível recusar agendamentos com status PENDENTE.'
            USING ERRCODE = 'P0002';
    END IF;

    SELECT om.monitor_id INTO v_slot_monitor_id
    FROM slot_agendamento sa
        INNER JOIN oferta_monitoria om ON sa.oferta_monitoria_id = om.id
    WHERE sa.id = v_agendamento.slot_id;

    IF v_slot_monitor_id != p_monitor_id THEN
        RAISE EXCEPTION 'ACESSO_NEGADO: Monitor % não é o responsável por este agendamento.', p_monitor_id
            USING ERRCODE = 'P0003';
    END IF;

    UPDATE agendamento
    SET
        status           = 'RECUSADO', --unica diferenca do primeiro
        mensagem_monitor = p_mensagem_monitor,
        respondido_em    = NOW(),
        updated_at       = NOW()
    WHERE id = p_agendamento_id;

    
    UPDATE slot_agendamento --se ele recusou o horario permanece livre para outros agendamentos
    SET disponivel = TRUE
    WHERE id = v_agendamento.slot_id;

    RAISE NOTICE 'Agendamento % recusado pelo monitor %.', p_agendamento_id, p_monitor_id;

EXCEPTION
    WHEN OTHERS THEN
        RAISE;
END;
$$;

COMMENT ON PROCEDURE sp_recusar_agendamento IS
'Recusa um agendamento individual. Valida existência, status PENDENTE, autoridade do monitor e libera o slot para novas solicitações.';
