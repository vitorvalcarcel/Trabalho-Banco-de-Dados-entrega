import uuid
import logging
from pathlib import Path
from datetime import date, datetime, time, timedelta, timezone
from sqlalchemy.orm import Session
from app.db.session import SessionLocal

from app.models.usuario import Usuario
from app.models.disciplina import Disciplina
from app.models.semestre import Semestre
from app.models.oferta_monitoria import OfertaMonitoria
from app.models.matricula import Matricula
from app.models.horario_monitoria import HorarioMonitoria
from app.models.slot_agendamento import SlotAgendamento
from app.models.agendamento import Agendamento
from app.models.pergunta_forum import PerguntaForum
from app.models.resposta_forum import RespostaForum
from app.models.tag import Tag
from app.core.security import hash_password

ASSETS_DIR = Path(__file__).parent / "seed_assets"

def _ler_foto(nome_arquivo: str) -> tuple[bytes, str]:
    for extensao, mime in [
        (nome_arquivo, "image/jpeg"),
        (nome_arquivo.replace(".jpg", ".jpeg"), "image/jpeg"),
        (nome_arquivo.replace(".jpg", ".JPG"), "image/jpeg"),
        (nome_arquivo.replace(".jpg", ".png"), "image/png"),
        (nome_arquivo.replace(".jpg", ".webp"), "image/webp"),
    ]:
        caminho = ASSETS_DIR / extensao
        if caminho.exists():
            return caminho.read_bytes(), mime
    for arquivo in ASSETS_DIR.glob("*"):
        base = arquivo.stem.lower()
        esperado = Path(nome_arquivo).stem.lower()
        if base == esperado:
            ext = arquivo.suffix.lower()
            mime = "image/jpeg" if ext in (".jpg", ".jpeg") else f"image/{ext.lstrip('.')}"
            return arquivo.read_bytes(), mime
    raise FileNotFoundError(f"Foto '{nome_arquivo}' não encontrada em {ASSETS_DIR}")

def clear_db(db: Session) -> None:
    db.query(RespostaForum).delete()
    db.query(PerguntaForum).delete()
    db.query(Agendamento).delete()
    db.query(SlotAgendamento).delete()
    db.query(HorarioMonitoria).delete()
    db.query(Matricula).delete()
    db.query(OfertaMonitoria).delete()
    db.query(Semestre).delete()
    db.query(Disciplina).delete()
    db.query(Tag).delete()
    db.query(Usuario).delete()
    db.commit()

def seed_semestres(db: Session) -> list[Semestre]:
    semestres = [
        Semestre(id=uuid.uuid4(), ano=2023, periodo=1, data_inicio=date(2023, 3, 1), data_fim=date(2023, 7, 15), ativo=False, created_at=datetime.now(timezone.utc)),
        Semestre(id=uuid.uuid4(), ano=2023, periodo=2, data_inicio=date(2023, 8, 15), data_fim=date(2023, 12, 20), ativo=False, created_at=datetime.now(timezone.utc)),
        Semestre(id=uuid.uuid4(), ano=2024, periodo=1, data_inicio=date(2024, 3, 1), data_fim=date(2024, 7, 15), ativo=False, created_at=datetime.now(timezone.utc)),
        Semestre(id=uuid.uuid4(), ano=2024, periodo=2, data_inicio=date(2024, 8, 15), data_fim=date(2024, 12, 20), ativo=False, created_at=datetime.now(timezone.utc)),
        Semestre(id=uuid.uuid4(), ano=2025, periodo=1, data_inicio=date(2025, 3, 1), data_fim=date(2025, 7, 15), ativo=False, created_at=datetime.now(timezone.utc)),
        Semestre(id=uuid.uuid4(), ano=2025, periodo=2, data_inicio=date(2025, 8, 15), data_fim=date(2026, 2, 15), ativo=True, created_at=datetime.now(timezone.utc)),
    ]
    for s in semestres:
        db.add(s)
    db.commit()
    return semestres

def seed_disciplinas(db: Session) -> list[Disciplina]:
    disciplinas = [
        Disciplina(id=uuid.uuid4(), codigo="CIC0097", nome="Banco de Dados", descricao="Conceitos de SGBD, modelagem E-R, SQL, transações e procedimentos.", departamento="DCC", created_at=datetime.now(timezone.utc)),
        Disciplina(id=uuid.uuid4(), codigo="CIC0004", nome="Algoritmos e Programação de Computadores", descricao="Introdução à programação de computadores usando linguagem C/Python.", departamento="DCC", created_at=datetime.now(timezone.utc)),
        Disciplina(id=uuid.uuid4(), codigo="CIC0105", nome="Estruturas de Dados", descricao="Filas, pilhas, listas, árvores, balanceamento e algoritmos de ordenação.", departamento="DCC", created_at=datetime.now(timezone.utc)),
        Disciplina(id=uuid.uuid4(), codigo="CIC0202", nome="Redes de Computadores", descricao="Arquitetura de redes, protocolos TCP/IP, roteamento e camada de aplicação.", departamento="DCC", created_at=datetime.now(timezone.utc)),
        Disciplina(id=uuid.uuid4(), codigo="CIC0124", nome="Engenharia de Software", descricao="Processos de software, análise de requisitos, arquitetura e testes.", departamento="DCC", created_at=datetime.now(timezone.utc)),
    ]
    for d in disciplinas:
        db.add(d)
    db.commit()
    return disciplinas

def seed_usuarios(db: Session) -> list[Usuario]:
    senha_hash = hash_password("12345678Aa")

    foto_vitor, mime_vitor = _ler_foto("vitor.jpg")
    foto_marcio, mime_marcio = _ler_foto("marcio.jpg")
    foto_ana, mime_ana = _ler_foto("ana.jpg")
    foto_julia, mime_julia = _ler_foto("julia.jpg")
    foto_maristela, mime_maristela = _ler_foto("maristela.jpg")

    usuarios = [
        Usuario(
            id=uuid.uuid4(),
            nome="Vitor",
            email="vitor@unb.br",
            senha_hash=hash_password("12345678Aa"),
            matricula_unb="180020304",
            papel="ADMIN",
            foto_perfil=foto_vitor,
            foto_mime_type=mime_vitor,
            data_nascimento=date(2000, 5, 10),
            telefone="61988887777",
            ativo=True,
            created_at=datetime.now(timezone.utc),
            updated_at=datetime.now(timezone.utc),
        ),
        Usuario(
            id=uuid.uuid4(),
            nome="Maristela",
            email="maristela@unb.br",
            senha_hash=senha_hash,
            matricula_unb=None,
            papel="PROFESSOR",
            foto_perfil=foto_maristela,
            foto_mime_type=mime_maristela,
            data_nascimento=date(1972, 3, 18),
            telefone="61977776666",
            ativo=True,
            created_at=datetime.now(timezone.utc),
            updated_at=datetime.now(timezone.utc),
        ),
        Usuario(
            id=uuid.uuid4(),
            nome="Marcio",
            email="marcio@unb.br",
            senha_hash=senha_hash,
            matricula_unb="201000111",
            papel="ALUNO",
            foto_perfil=foto_marcio,
            foto_mime_type=mime_marcio,
            data_nascimento=date(2002, 7, 15),
            telefone="61955554444",
            ativo=True,
            created_at=datetime.now(timezone.utc),
            updated_at=datetime.now(timezone.utc),
        ),
        Usuario(
            id=uuid.uuid4(),
            nome="Ana",
            email="ana@unb.br",
            senha_hash=senha_hash,
            matricula_unb="201000222",
            papel="MONITOR",
            foto_perfil=foto_ana,
            foto_mime_type=mime_ana,
            data_nascimento=date(2003, 6, 25),
            telefone="61944443333",
            ativo=True,
            created_at=datetime.now(timezone.utc),
            updated_at=datetime.now(timezone.utc),
        ),
        Usuario(
            id=uuid.uuid4(),
            nome="Júlia",
            email="julia@unb.br",
            senha_hash=senha_hash,
            matricula_unb="221000333",
            papel="ALUNO",
            foto_perfil=foto_julia,
            foto_mime_type=mime_julia,
            data_nascimento=date(2004, 11, 8),
            telefone="61933332222",
            ativo=True,
            created_at=datetime.now(timezone.utc),
            updated_at=datetime.now(timezone.utc),
        ),
    ]
    for u in usuarios:
        db.add(u)
    db.commit()
    return usuarios

def seed_ofertas_e_horarios(db: Session, usuarios: list[Usuario], disciplinas: list[Disciplina], semestres: list[Semestre]) -> list[OfertaMonitoria]:
    monitor_ana = next(u for u in usuarios if u.email == "ana@unb.br")
    prof_maristela = next(u for u in usuarios if u.email == "maristela@unb.br")
    semestre_ativo = next(s for s in semestres if s.ativo)

    ofertas = [
        OfertaMonitoria(id=uuid.uuid4(), monitor_id=monitor_ana.id, disciplina_id=disciplinas[0].id, semestre_id=semestre_ativo.id, professor_id=prof_maristela.id, sala_atendimento="Sala A1-05 DCC", link_online=None, modalidade="PRESENCIAL", ativa=True, created_at=datetime.now(timezone.utc)),
        OfertaMonitoria(id=uuid.uuid4(), monitor_id=monitor_ana.id, disciplina_id=disciplinas[1].id, semestre_id=semestre_ativo.id, professor_id=prof_maristela.id, sala_atendimento="Sala A1-05 DCC", link_online=None, modalidade="PRESENCIAL", ativa=True, created_at=datetime.now(timezone.utc)),
        OfertaMonitoria(id=uuid.uuid4(), monitor_id=monitor_ana.id, disciplina_id=disciplinas[2].id, semestre_id=semestre_ativo.id, professor_id=prof_maristela.id, sala_atendimento="Sala A1-08 DCC", link_online=None, modalidade="PRESENCIAL", ativa=True, created_at=datetime.now(timezone.utc)),
        OfertaMonitoria(id=uuid.uuid4(), monitor_id=monitor_ana.id, disciplina_id=disciplinas[3].id, semestre_id=semestre_ativo.id, professor_id=prof_maristela.id, sala_atendimento="Teams Online", link_online="https://teams.microsoft.com/l/meetup-join/example", modalidade="REMOTA", ativa=True, created_at=datetime.now(timezone.utc)),
        OfertaMonitoria(id=uuid.uuid4(), monitor_id=monitor_ana.id, disciplina_id=disciplinas[4].id, semestre_id=semestre_ativo.id, professor_id=prof_maristela.id, sala_atendimento="Sala A1-05 DCC", link_online=None, modalidade="PRESENCIAL", ativa=True, created_at=datetime.now(timezone.utc)),
    ]
    for o in ofertas:
        db.add(o)
    db.commit()

    horarios = [
        HorarioMonitoria(id=uuid.uuid4(), oferta_monitoria_id=ofertas[0].id, dia_semana="SEGUNDA", horario_inicio=time(14, 0), horario_fim=time(16, 0), local_atendimento="Sala A1-05 DCC", observacoes="Dúvidas gerais de BD", created_at=datetime.now(timezone.utc)),
        HorarioMonitoria(id=uuid.uuid4(), oferta_monitoria_id=ofertas[1].id, dia_semana="TERCA", horario_inicio=time(10, 0), horario_fim=time(12, 0), local_atendimento="Sala A1-05 DCC", observacoes="Dúvidas de laboratório APC", created_at=datetime.now(timezone.utc)),
        HorarioMonitoria(id=uuid.uuid4(), oferta_monitoria_id=ofertas[2].id, dia_semana="QUARTA", horario_inicio=time(14, 0), horario_fim=time(16, 0), local_atendimento="Sala A1-08 DCC", observacoes="Resolução de listas de ED", created_at=datetime.now(timezone.utc)),
        HorarioMonitoria(id=uuid.uuid4(), oferta_monitoria_id=ofertas[3].id, dia_semana="QUINTA", horario_inicio=time(16, 0), horario_fim=time(18, 0), local_atendimento="Teams Online", observacoes="Plantão online de Redes", created_at=datetime.now(timezone.utc)),
        HorarioMonitoria(id=uuid.uuid4(), oferta_monitoria_id=ofertas[4].id, dia_semana="SEXTA", horario_inicio=time(8, 0), horario_fim=time(10, 0), local_atendimento="Sala A1-05 DCC", observacoes="Revisão para provas de ES", created_at=datetime.now(timezone.utc)),
    ]
    for h in horarios:
        db.add(h)
    db.commit()
    return ofertas

def seed_matriculas(db: Session, usuarios: list[Usuario], ofertas: list[OfertaMonitoria]) -> list[Matricula]:
    aluno_julia = next(u for u in usuarios if u.email == "julia@unb.br")
    aluno_marcio = next(u for u in usuarios if u.email == "marcio@unb.br")

    matriculas = [
        Matricula(id=uuid.uuid4(), aluno_id=aluno_julia.id, oferta_monitoria_id=ofertas[0].id, created_at=datetime.now(timezone.utc)),
        Matricula(id=uuid.uuid4(), aluno_id=aluno_julia.id, oferta_monitoria_id=ofertas[1].id, created_at=datetime.now(timezone.utc)),
        Matricula(id=uuid.uuid4(), aluno_id=aluno_julia.id, oferta_monitoria_id=ofertas[2].id, created_at=datetime.now(timezone.utc)),
        Matricula(id=uuid.uuid4(), aluno_id=aluno_julia.id, oferta_monitoria_id=ofertas[3].id, created_at=datetime.now(timezone.utc)),
        Matricula(id=uuid.uuid4(), aluno_id=aluno_julia.id, oferta_monitoria_id=ofertas[4].id, created_at=datetime.now(timezone.utc)),
        Matricula(id=uuid.uuid4(), aluno_id=aluno_marcio.id, oferta_monitoria_id=ofertas[0].id, created_at=datetime.now(timezone.utc)),
        Matricula(id=uuid.uuid4(), aluno_id=aluno_marcio.id, oferta_monitoria_id=ofertas[1].id, created_at=datetime.now(timezone.utc)),
        Matricula(id=uuid.uuid4(), aluno_id=aluno_marcio.id, oferta_monitoria_id=ofertas[2].id, created_at=datetime.now(timezone.utc)),
        Matricula(id=uuid.uuid4(), aluno_id=aluno_marcio.id, oferta_monitoria_id=ofertas[3].id, created_at=datetime.now(timezone.utc)),
        Matricula(id=uuid.uuid4(), aluno_id=aluno_marcio.id, oferta_monitoria_id=ofertas[4].id, created_at=datetime.now(timezone.utc)),
    ]
    for m in matriculas:
        db.add(m)
    db.commit()
    return matriculas

def seed_slots_e_agendamentos(db: Session, usuarios: list[Usuario], ofertas: list[OfertaMonitoria]) -> None:
    aluno_julia = next(u for u in usuarios if u.email == "julia@unb.br")

    hoje = datetime.now(timezone.utc)
    slot1_inicio = hoje + timedelta(days=2, hours=4)
    slot2_inicio = hoje + timedelta(days=2, hours=5)
    slot3_inicio = hoje + timedelta(days=3, hours=2)
    slot4_inicio = hoje + timedelta(days=4, hours=6)
    slot5_inicio = hoje + timedelta(days=5, hours=4)
    slot6_inicio = hoje + timedelta(days=6, hours=2)
    slot7_inicio = hoje + timedelta(days=6, hours=4)

    slots = [
        SlotAgendamento(id=uuid.uuid4(), oferta_monitoria_id=ofertas[0].id, data_hora_inicio=slot1_inicio, data_hora_fim=slot1_inicio + timedelta(hours=1), disponivel=True, local_atendimento="Sala A1-05 DCC", created_at=datetime.now(timezone.utc)),
        SlotAgendamento(id=uuid.uuid4(), oferta_monitoria_id=ofertas[0].id, data_hora_inicio=slot2_inicio, data_hora_fim=slot2_inicio + timedelta(hours=1), disponivel=True, local_atendimento="Sala A1-05 DCC", created_at=datetime.now(timezone.utc)),
        SlotAgendamento(id=uuid.uuid4(), oferta_monitoria_id=ofertas[1].id, data_hora_inicio=slot3_inicio, data_hora_fim=slot3_inicio + timedelta(hours=1), disponivel=True, local_atendimento="Sala A1-05 DCC", created_at=datetime.now(timezone.utc)),
        SlotAgendamento(id=uuid.uuid4(), oferta_monitoria_id=ofertas[2].id, data_hora_inicio=slot4_inicio, data_hora_fim=slot4_inicio + timedelta(hours=1), disponivel=True, local_atendimento="Sala A1-08 DCC", created_at=datetime.now(timezone.utc)),
        SlotAgendamento(id=uuid.uuid4(), oferta_monitoria_id=ofertas[3].id, data_hora_inicio=slot5_inicio, data_hora_fim=slot5_inicio + timedelta(hours=1), disponivel=True, local_atendimento="Teams Online", created_at=datetime.now(timezone.utc)),
        SlotAgendamento(id=uuid.uuid4(), oferta_monitoria_id=ofertas[0].id, data_hora_inicio=slot6_inicio, data_hora_fim=slot6_inicio + timedelta(hours=1), disponivel=True, local_atendimento="Sala A1-05 DCC", created_at=datetime.now(timezone.utc)),
        SlotAgendamento(id=uuid.uuid4(), oferta_monitoria_id=ofertas[0].id, data_hora_inicio=slot7_inicio, data_hora_fim=slot7_inicio + timedelta(hours=1), disponivel=True, local_atendimento="Sala A1-05 DCC", created_at=datetime.now(timezone.utc)),
    ]
    for s in slots:
        db.add(s)
    db.commit()

    agendamentos = [
        Agendamento(id=uuid.uuid4(), slot_id=slots[1].id, aluno_id=aluno_julia.id, status="CONFIRMADO", assunto="Dúvida sobre Modelo E-R e normalização", mensagem_monitor="Tudo certo, traga seu rascunho do diagrama.", solicitado_em=hoje, respondido_em=hoje, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
        Agendamento(id=uuid.uuid4(), slot_id=slots[2].id, aluno_id=aluno_julia.id, status="PENDENTE", assunto="Dúvida sobre Recursão em C", mensagem_monitor=None, solicitado_em=hoje, respondido_em=None, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
        Agendamento(id=uuid.uuid4(), slot_id=slots[3].id, aluno_id=aluno_julia.id, status="CONFIRMADO", assunto="Ajuda com árvores AVL", mensagem_monitor="Vejo você lá na sala.", solicitado_em=hoje, respondido_em=hoje, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
        Agendamento(id=uuid.uuid4(), slot_id=slots[4].id, aluno_id=aluno_julia.id, status="PENDENTE", assunto="Dúvida sobre protocolo TCP/IP", mensagem_monitor=None, solicitado_em=hoje, respondido_em=None, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
        Agendamento(id=uuid.uuid4(), slot_id=slots[5].id, aluno_id=aluno_julia.id, status="RECUSADO", assunto="Dúvida sobre SQL JOIN", mensagem_monitor="Não poderei atender neste horário específico, remarque.", solicitado_em=hoje, respondido_em=hoje, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
    ]
    for a in agendamentos:
        db.add(a)
    db.commit()

    slots[1].disponivel = False
    slots[2].disponivel = False
    slots[3].disponivel = False
    slots[4].disponivel = False
    slots[5].disponivel = False
    db.commit()

def seed_tags(db: Session) -> list[Tag]:
    tags = [
        Tag(id=uuid.uuid4(), nome="Dúvida Teórica", cor="#f75a68"),
        Tag(id=uuid.uuid4(), nome="Prova 1", cor="#00b37e"),
        Tag(id=uuid.uuid4(), nome="Exercício Prático", cor="#8257e5"),
        Tag(id=uuid.uuid4(), nome="Trabalho Final", cor="#ff9000"),
        Tag(id=uuid.uuid4(), nome="Material de Aula", cor="#6c757d"),
    ]
    for t in tags:
        db.add(t)
    db.commit()
    return tags

def seed_forum(db: Session, usuarios: list[Usuario], disciplinas: list[Disciplina], semestres: list[Semestre], tags: list[Tag]) -> None:
    aluno_julia = next(u for u in usuarios if u.email == "julia@unb.br")
    monitor_marcio = next(u for u in usuarios if u.email == "marcio@unb.br")
    monitor_ana = next(u for u in usuarios if u.email == "ana@unb.br")
    prof_maristela = next(u for u in usuarios if u.email == "maristela@unb.br")
    semestre_ativo = next(s for s in semestres if s.ativo)

    perguntas = [
        PerguntaForum(id=uuid.uuid4(), disciplina_id=disciplinas[0].id, autor_id=aluno_julia.id, semestre_id=semestre_ativo.id, titulo="Como funciona a normalização 3NF?", conteudo="Estou com dúvidas sobre o conceito de dependência transitiva na terceira forma normal. Alguém poderia dar um exemplo prático com uma tabela real?", resolvida=True, views=14, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
        PerguntaForum(id=uuid.uuid4(), disciplina_id=disciplinas[0].id, autor_id=aluno_julia.id, semestre_id=semestre_ativo.id, titulo="Qual a diferença entre LEFT JOIN e INNER JOIN?", conteudo="Não entendi muito bem o comportamento das tuplas que não encontram correspondência no LEFT JOIN. O professor deu um exemplo em sala mas fiquei confusa.", resolvida=True, views=9, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
        PerguntaForum(id=uuid.uuid4(), disciplina_id=disciplinas[1].id, autor_id=aluno_julia.id, semestre_id=semestre_ativo.id, titulo="O que é estouro de pilha (stack overflow)?", conteudo="Meu código recursivo em C está dando falha de segmentação. Acho que é estouro de pilha mas não sei como depurar.", resolvida=False, views=17, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
        PerguntaForum(id=uuid.uuid4(), disciplina_id=disciplinas[2].id, autor_id=aluno_julia.id, semestre_id=semestre_ativo.id, titulo="Como balancear uma árvore AVL?", conteudo="Como identificar se a rotação necessária após uma inserção é dupla ou simples? Fiz vários exemplos mas ainda erro.", resolvida=True, views=22, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
        PerguntaForum(id=uuid.uuid4(), disciplina_id=disciplinas[3].id, autor_id=aluno_julia.id, semestre_id=semestre_ativo.id, titulo="Para que serve o protocolo ARP?", conteudo="Qual a finalidade de mapear IP para endereço MAC físico na rede local? Vi que isso acontece na camada de enlace mas não entendi bem.", resolvida=False, views=6, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
    ]

    perguntas[0].tags.append(tags[0])
    perguntas[1].tags.append(tags[0])
    perguntas[2].tags.append(tags[2])
    perguntas[3].tags.append(tags[1])
    perguntas[4].tags.append(tags[4])

    for p in perguntas:
        db.add(p)
    db.commit()

    respostas = [
        RespostaForum(id=uuid.uuid4(), pergunta_id=perguntas[0].id, autor_id=monitor_marcio.id, conteudo="Uma dependência transitiva ocorre quando A → B e B → C, mas A → C. Para estar na 3NF, todos os atributos não-chave devem depender SOMENTE da chave primária. Exemplo: Funcionario(matrícula, departamento, chefe_depto, tel_chefe) — tel_chefe depende de chefe_depto, não da matrícula.", aceita=True, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
        RespostaForum(id=uuid.uuid4(), pergunta_id=perguntas[1].id, autor_id=prof_maristela.id, conteudo="O INNER JOIN retorna apenas as linhas que têm correspondência nas duas tabelas. O LEFT JOIN retorna TODAS as linhas da tabela da esquerda e NULL nos campos da direita quando não há correspondência. Use LEFT JOIN quando quiser incluir registros sem par.", aceita=True, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
        RespostaForum(id=uuid.uuid4(), pergunta_id=perguntas[2].id, autor_id=monitor_marcio.id, conteudo="O estouro de pilha geralmente ocorre quando o caso base da recursão não é atingido, fazendo o programa chamar a função infinitamente. Verifique se a condição de parada está correta e se os parâmetros estão realmente convergindo para ela.", aceita=False, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
        RespostaForum(id=uuid.uuid4(), pergunta_id=perguntas[3].id, autor_id=monitor_ana.id, conteudo="Após uma inserção, calcule o fator de balanceamento (altura filho esq - altura filho dir). Se o desbalanceamento for LL ou RR, use rotação simples. Se for LR ou RL, use rotação dupla (primeiro rotaciona o filho, depois a raiz).", aceita=True, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
        RespostaForum(id=uuid.uuid4(), pergunta_id=perguntas[4].id, autor_id=prof_maristela.id, conteudo="O ARP (Address Resolution Protocol) mapeia endereços IP lógicos (camada de rede) para endereços MAC físicos (camada de enlace). Quando um dispositivo quer enviar um pacote para um IP na mesma rede, ele faz um broadcast ARP perguntando 'quem tem esse IP?' e o dono responde com seu MAC.", aceita=False, created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
    ]
    for r in respostas:
        db.add(r)
    db.commit()

def run_all_seeds() -> None:
    db = SessionLocal()
    try:
        logging.info("Limpando banco de dados anterior...")
        clear_db(db)

        logging.info("Criando semestres...")
        semestres = seed_semestres(db)

        logging.info("Criando disciplinas...")
        disciplinas = seed_disciplinas(db)

        logging.info("Lendo fotos e criando usuários...")
        usuarios = seed_usuarios(db)

        logging.info("Criando ofertas e horários fixos...")
        ofertas = seed_ofertas_e_horarios(db, usuarios, disciplinas, semestres)

        logging.info("Criando matrículas...")
        seed_matriculas(db, usuarios, ofertas)

        logging.info("Criando slots e agendamentos...")
        seed_slots_e_agendamentos(db, usuarios, ofertas)

        logging.info("Criando tags do fórum...")
        tags = seed_tags(db)

        logging.info("Criando fórum (perguntas e respostas)...")
        seed_forum(db, usuarios, disciplinas, semestres, tags)

        logging.info("População de sementes concluída com sucesso!")
    except Exception as e:
        db.rollback()
        logging.critical(f"Erro crítico durante população de dados: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    import sys
    logging.basicConfig(level=logging.INFO)
    print("Iniciando população do banco de dados...")
    try:
        run_all_seeds()
        print("Banco de dados populado com sucesso!")
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"Erro ao popular o banco de dados: {e}")
        sys.exit(1)
