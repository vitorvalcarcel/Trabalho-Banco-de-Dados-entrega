-- Índices para tabela agendamento
CREATE INDEX idx_agendamento_aluno_id     ON agendamento(aluno_id);
CREATE INDEX idx_agendamento_status       ON agendamento(status);

-- Índices para tabela slot_agendamento
CREATE INDEX idx_slot_oferta_id           ON slot_agendamento(oferta_monitoria_id);
CREATE INDEX idx_slot_data_hora_inicio    ON slot_agendamento(data_hora_inicio);
CREATE INDEX idx_slot_disponivel          ON slot_agendamento(disponivel) WHERE disponivel = TRUE;

-- Índices para tabela horario_monitoria
CREATE INDEX idx_horario_oferta_id        ON horario_monitoria(oferta_monitoria_id);
CREATE INDEX idx_horario_dia_semana       ON horario_monitoria(dia_semana);

-- Índices para tabela pergunta_forum
CREATE INDEX idx_pergunta_disciplina_id   ON pergunta_forum(disciplina_id);
CREATE INDEX idx_pergunta_autor_id        ON pergunta_forum(autor_id);
CREATE INDEX idx_pergunta_semestre_id     ON pergunta_forum(semestre_id);
CREATE INDEX idx_pergunta_created_at      ON pergunta_forum(created_at DESC);

-- Índices para tabela resposta_forum
CREATE INDEX idx_resposta_pergunta_id     ON resposta_forum(pergunta_id);
CREATE INDEX idx_resposta_autor_id        ON resposta_forum(autor_id);

-- Índices para tabela oferta_monitoria
CREATE INDEX idx_oferta_monitor_id        ON oferta_monitoria(monitor_id);
CREATE INDEX idx_oferta_disciplina_id     ON oferta_monitoria(disciplina_id);
CREATE INDEX idx_oferta_semestre_id       ON oferta_monitoria(semestre_id);
