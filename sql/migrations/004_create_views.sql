CREATE OR REPLACE VIEW vw_horarios_monitoria AS
SELECT
    hm.id                       AS horario_id,
    om.id                       AS oferta_monitoria_id,
    d.id                        AS disciplina_id,
    u.id                        AS monitor_id,
    s.id                        AS semestre_id,

    hm.dia_semana,
    hm.horario_inicio,
    hm.horario_fim,
    COALESCE(hm.local_atendimento, om.sala_atendimento) AS local_atendimento,
    om.link_online,
    om.modalidade,
    hm.observacoes,

    u.nome                      AS monitor_nome,
    u.email                     AS monitor_email,
    d.codigo                    AS disciplina_codigo,
    d.nome                      AS disciplina_nome,
    d.departamento              AS disciplina_departamento,

    s.ano                       AS semestre_ano,
    s.periodo                   AS semestre_periodo,
    s.ativo                     AS semestre_ativo,

    p.nome                      AS professor_nome,

    hm.created_at               AS horario_created_at

FROM horario_monitoria hm
    INNER JOIN oferta_monitoria om ON hm.oferta_monitoria_id = om.id
    INNER JOIN disciplina       d  ON om.disciplina_id = d.id
    INNER JOIN usuario          u  ON om.monitor_id = u.id
    INNER JOIN semestre         s  ON om.semestre_id = s.id
    LEFT  JOIN usuario          p  ON om.professor_id = p.id

WHERE
    om.ativa = TRUE
    AND u.ativo = TRUE;

