CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Tabela 1: usuario
-- Entidade central de todos os usuários do sistema (alunos, monitores, professores e admins).
CREATE TABLE usuario (
    id                UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    nome              VARCHAR(150)  NOT NULL,
    email             VARCHAR(254)  NOT NULL UNIQUE,
    senha_hash        VARCHAR(255)  NOT NULL,
    matricula_unb     VARCHAR(9)    UNIQUE,
    papel             papel_usuario NOT NULL DEFAULT 'ALUNO',
    foto_perfil       BYTEA,                       -- Foto de perfil armazenada como dado binário BYTEA
    foto_mime_type    VARCHAR(30),                 -- MIME type da foto de perfil (ex: image/jpeg, image/png)
    data_nascimento   DATE,
    telefone          VARCHAR(20),
    ativo             BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Tabela 2: disciplina
-- Disciplinas acadêmicas oferecidas pela UnB. O histórico do fórum é vinculado a esta tabela.
CREATE TABLE disciplina (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo      VARCHAR(10)  NOT NULL UNIQUE,  -- Código oficial da disciplina no sistema da UnB (ex: CIC0097)
    nome        VARCHAR(200) NOT NULL,
    descricao   TEXT,
    departamento VARCHAR(100),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Tabela 3: semestre
-- Períodos letivos da UnB. Ex: 2025/1, 2025/2.
CREATE TABLE semestre (
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    ano         SMALLINT     NOT NULL,
    periodo     SMALLINT     NOT NULL CHECK (periodo IN (1, 2)),
    data_inicio DATE         NOT NULL,
    data_fim    DATE         NOT NULL,
    ativo       BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_semestre_ano_periodo UNIQUE (ano, periodo)
);

-- Tabela 4: oferta_monitoria
-- Vínculo formal de um monitor a uma disciplina em um semestre. Um mesmo aluno pode ser monitor em múltiplas disciplinas/semestres.
CREATE TABLE oferta_monitoria (
    id              UUID                 PRIMARY KEY DEFAULT gen_random_uuid(),
    monitor_id      UUID                 NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    disciplina_id   UUID                 NOT NULL REFERENCES disciplina(id) ON DELETE CASCADE,
    semestre_id     UUID                 NOT NULL REFERENCES semestre(id) ON DELETE CASCADE,
    professor_id    UUID                 REFERENCES usuario(id) ON DELETE SET NULL,
    sala_atendimento VARCHAR(50),
    link_online     VARCHAR(500),
    modalidade      modalidade_atendimento NOT NULL DEFAULT 'PRESENCIAL',
    ativa           BOOLEAN              NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ          NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_oferta_monitor_disciplina_semestre
        UNIQUE (monitor_id, disciplina_id, semestre_id)
);

-- Tabela 5: matricula
-- Matrícula de um aluno em um semestre/disciplina com monitoria. Garante controle de acesso ao fórum e agendamentos.
CREATE TABLE matricula (
    id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    aluno_id            UUID        NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    oferta_monitoria_id UUID        NOT NULL REFERENCES oferta_monitoria(id) ON DELETE CASCADE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_matricula_aluno_oferta UNIQUE (aluno_id, oferta_monitoria_id)
);

-- Tabela 6: horario_monitoria
-- Horários fixos e recorrentes de uma oferta de monitoria. Usado para popular o calendário semanal.
CREATE TABLE horario_monitoria (
    id                  UUID                   PRIMARY KEY DEFAULT gen_random_uuid(),
    oferta_monitoria_id UUID                   NOT NULL REFERENCES oferta_monitoria(id) ON DELETE CASCADE,
    dia_semana          dia_semana             NOT NULL,
    horario_inicio      TIME                   NOT NULL,
    horario_fim         TIME                   NOT NULL,
    local_atendimento   VARCHAR(100),
    observacoes         TEXT,
    created_at          TIMESTAMPTZ            NOT NULL DEFAULT NOW(),

    CONSTRAINT ck_horario_inicio_fim CHECK (horario_inicio < horario_fim)
);

-- Tabela 7: slot_agendamento
-- Slots de horário disponíveis para agendamento individual, criados pelo monitor.
CREATE TABLE slot_agendamento (
    id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    oferta_monitoria_id UUID        NOT NULL REFERENCES oferta_monitoria(id) ON DELETE CASCADE,
    data_hora_inicio    TIMESTAMPTZ NOT NULL,
    data_hora_fim       TIMESTAMPTZ NOT NULL,
    disponivel          BOOLEAN     NOT NULL DEFAULT TRUE,
    local_atendimento   VARCHAR(100),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT ck_slot_inicio_fim CHECK (data_hora_inicio < data_hora_fim)
);

-- Tabela 8: agendamento
-- Agendamento individual de um aluno com um monitor. O campo UNIQUE no slot_id garante que cada slot só pode ter um agendamento.
CREATE TABLE agendamento (
    id              UUID               PRIMARY KEY DEFAULT gen_random_uuid(),
    slot_id         UUID               NOT NULL UNIQUE REFERENCES slot_agendamento(id) ON DELETE CASCADE,
    aluno_id        UUID               NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    status          status_agendamento NOT NULL DEFAULT 'PENDENTE',
    assunto         TEXT               NOT NULL,
    mensagem_monitor TEXT,
    solicitado_em   TIMESTAMPTZ        NOT NULL DEFAULT NOW(),
    respondido_em   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ        NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ        NOT NULL DEFAULT NOW()
);

-- Tabela 9: pergunta_forum
-- Perguntas do fórum. Vinculadas à DISCIPLINA (não ao semestre), garantindo o histórico permanente.
CREATE TABLE pergunta_forum (
    id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    disciplina_id UUID        NOT NULL REFERENCES disciplina(id) ON DELETE CASCADE,
    autor_id      UUID        NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    semestre_id   UUID        REFERENCES semestre(id) ON DELETE SET NULL, -- Semestre em que a pergunta foi criada
    titulo        VARCHAR(300) NOT NULL,
    conteudo      TEXT        NOT NULL,
    resolvida     BOOLEAN     NOT NULL DEFAULT FALSE,
    views         INTEGER     NOT NULL DEFAULT 0,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela 10: resposta_forum
-- Respostas às perguntas do fórum. A coluna "aceita" indica a resposta solução.
CREATE TABLE resposta_forum (
    id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    pergunta_id   UUID        NOT NULL REFERENCES pergunta_forum(id) ON DELETE CASCADE,
    autor_id      UUID        NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    conteudo      TEXT        NOT NULL,
    aceita        BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela 11: tag
-- Tags para categorizar perguntas do fórum (ex: Prova 1, Lista 3, Conceito).
CREATE TABLE tag (
    id    UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    nome  VARCHAR(50) NOT NULL UNIQUE,
    cor   VARCHAR(7)  DEFAULT '#6c757d'
);

-- Tabela 12: pergunta_tag
-- Tabela associativa N:N entre perguntas do fórum e tags de categoria.
CREATE TABLE pergunta_tag (
    pergunta_id UUID NOT NULL REFERENCES pergunta_forum(id) ON DELETE CASCADE,
    tag_id      UUID NOT NULL REFERENCES tag(id) ON DELETE CASCADE,

    PRIMARY KEY (pergunta_id, tag_id)
);
