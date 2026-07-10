from typing import Tuple
from fastapi import UploadFile, Response, HTTPException
import io
from PIL import Image

def processar_e_validar_imagem(arquivo: UploadFile) -> Tuple[bytes, str]:
    """
    Objetivo: Lê, valida e processa o arquivo de imagem enviado pelo usuário.
    Parâmetros: arquivo (UploadFile — objeto do FastAPI com o arquivo enviado).
    Retorno: Tupla (bytes — conteúdo processado, str — mime_type).
    Lógica:
    - Valida o MIME type do arquivo (aceita somente image/jpeg, image/png, image/webp).
    - Valida o tamanho (máximo 5MB).
    - Usa Pillow (PIL) para abrir a imagem e verificar integridade.
    - Redimensiona para máximo 400x400 pixels mantendo proporção (thumbnail).
    - Converte para JPEG com qualidade 85% para otimizar o tamanho no banco.
    - Retorna os bytes da imagem processada e o mime_type 'image/jpeg'.
    """
    if arquivo.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(status_code=400, detail="Formato de imagem não suportado. Use JPEG, PNG ou WEBP.")
    
    file_bytes = arquivo.file.read()
    
    if len(file_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="A imagem excede o tamanho máximo de 5MB.")
    
    try:
        img = Image.open(io.BytesIO(file_bytes))
        img.verify() # Verifica a integridade (não carrega a imagem inteira)
        
        # Reabre para modificar após verify()
        img = Image.open(io.BytesIO(file_bytes))
        
        # Converte para RGB se tiver transparência (ex: PNG) para salvar como JPEG
        if img.mode in ("RGBA", "P"):
            img = img.convert("RGB")
            
        img.thumbnail((400, 400))
        
        output = io.BytesIO()
        img.save(output, format="JPEG", quality=85)
        return output.getvalue(), "image/jpeg"
    except Exception as e:
        raise HTTPException(status_code=400, detail="Arquivo de imagem corrompido ou inválido.")

def bytes_para_response(foto_bytes: bytes, mime_type: str) -> Response:
    """
    Objetivo: Converte os bytes BYTEA do banco em uma Response HTTP com Content-Type correto.
    Parâmetros: foto_bytes (bytes), mime_type (str — ex: 'image/jpeg').
    Retorno: Response do FastAPI com os bytes e Content-Type adequado para o browser renderizar.
    Lógica: return Response(content=foto_bytes, media_type=mime_type).
    """
    return Response(content=foto_bytes, media_type=mime_type)
