-- Papel do usuário no sistema
CREATE TYPE papel_usuario AS ENUM ('ALUNO', 'MONITOR', 'PROFESSOR', 'ADMIN');

-- Dias da semana para horários fixos de monitoria
CREATE TYPE dia_semana AS ENUM (
    'SEGUNDA', 'TERCA', 'QUARTA', 'QUINTA', 'SEXTA', 'SABADO'
);

-- Status do agendamento individual
CREATE TYPE status_agendamento AS ENUM (
    'PENDENTE', 'CONFIRMADO', 'RECUSADO', 'CANCELADO', 'CONCLUIDO'
);

-- Modalidade do atendimento
CREATE TYPE modalidade_atendimento AS ENUM ('PRESENCIAL', 'REMOTA', 'HIBRIDA');
