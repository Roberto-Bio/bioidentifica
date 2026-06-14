from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.responses import HTMLResponse, FileResponse
from pydantic import BaseModel
from typing import Optional
import httpx

app = FastAPI(title="BioIdentifica API", version="2.0")

PLANTNET_API_KEY = "2b10WAncN0iQDPvFP6x3iL7u" # <-- COLOQUE A SUA CHAVE AQUI
PLANTNET_URL = f"https://my-api.plantnet.org/v2/identify/all?api-key={PLANTNET_API_KEY}&lang=pt"

GBIF_TAXON_URL = "https://api.gbif.org/v1/species/match"

# --- 1. Novos Modelos de Dados (Mais Completos) ---
class DadosTaxonomicos(BaseModel):
    reino: str
    filo: str
    classe: str
    ordem: str
    familia: str
    genero: str
    especie: str
    autoria: Optional[str] = "Não informada"
    nomes_populares: str = "Não registado"
    confianca_ia: float

class DadosMorfologicos(BaseModel):
    # As APIs abertas não fornecem morfologia. Isto prepara o terreno 
    # para cruzamento futuro com as planilhas oficiais.
    habito: str = "Requer cruzamento com base local"
    dominio_fitogeografico: str = "Requer cruzamento com base local"

class PlantaIdentificada(BaseModel):
    id_captura: str
    taxonomia: DadosTaxonomicos
    morfologia: DadosMorfologicos
    geojson: dict

@app.get("/", response_class=HTMLResponse)
async def carregar_interface_pwa():
    try:
        with open("index.html", "r", encoding="utf-8") as f:
            return f.read()
    except FileNotFoundError:
        return "<h1>Erro</h1><p>Ficheiro index.html não encontrado.</p>"
@app.get("/manifest.json")
async def entregar_manifesto():
    return FileResponse("manifest.json")

@app.get("/icon.png")
async def entregar_icone():
    return FileResponse("icon.png")

async def identificar_via_plantnet(image_bytes: bytes) -> tuple[str, float, str]:
    async with httpx.AsyncClient() as client:
        files = {'images': ('planta.jpg', image_bytes, 'image/jpeg')}
        response = await client.post(PLANTNET_URL, files=files, timeout=20.0)
        response.raise_for_status()
        dados = response.json()
        
        if dados.get("results") and len(dados["results"]) > 0:
            melhor = dados["results"][0]
            nome = melhor["species"]["scientificNameWithoutAuthor"]
            confianca = melhor["score"] * 100
            
            # NOVO: Capturando os nomes populares
            nomes_lista = melhor["species"].get("commonNames", [])
            nomes_populares = ", ".join(nomes_lista) if nomes_lista else "Nenhum registo na base"
            
            return nome, round(confianca, 2), nomes_populares
        raise HTTPException(status_code=404, detail="Não reconhecida.")

async def validar_dados_botanicos(nome_cientifico: str) -> dict:
    """ Agora extrai a hierarquia completa do GBIF """
    async with httpx.AsyncClient() as client:
        params = {"name": nome_cientifico, "strict": "false"}
        response = await client.get(GBIF_TAXON_URL, params=params, timeout=15.0)
        response.raise_for_status()
        dados = response.json()
        
        if dados.get("matchType") in ["EXACT", "FUZZY"]:
            return {
                "reino": dados.get("kingdom", "Plantae"),
                "filo": dados.get("phylum", "Tracheophyta"),
                "classe": dados.get("class", "Magnoliopsida"),
                "ordem": dados.get("order", "Indefinida"),
                "familia": dados.get("family", "Indefinida"),
                "genero": dados.get("genus", "Indefinido"),
                "autoria": dados.get("scientificName", "").replace(nome_cientifico, "").strip()
            }
        return {"reino": "-", "filo": "-", "classe": "-", "ordem": "-", "familia": "-", "genero": "-", "autoria": "-"}

@app.post("/api/identificar", response_model=PlantaIdentificada)
async def receber_captura_campo(
    latitude: float = Form(...),
    longitude: float = Form(...),
    image: UploadFile = File(...)
):
    conteudo_imagem = await image.read()
    # Adicione a variável nomes_populares aqui:
    nome_cientifico, confianca, nomes_populares = await identificar_via_plantnet(conteudo_imagem)
    dados_oficiais = await validar_dados_botanicos(nome_cientifico)
    
    taxonomia = DadosTaxonomicos(
        reino=dados_oficiais["reino"],
        filo=dados_oficiais["filo"],
        classe=dados_oficiais["classe"],
        ordem=dados_oficiais["ordem"],
        familia=dados_oficiais["familia"],
        genero=dados_oficiais["genero"],
        especie=nome_cientifico,
        autoria=dados_oficiais["autoria"] if dados_oficiais["autoria"] else "Não registada",
        nomes_populares=nomes_populares, # <-- ADICIONE ESTA LINHA AQUI
        confianca_ia=confianca
    )
    
    geojson = {
        "type": "Feature",
        "geometry": {"type": "Point", "coordinates": [longitude, latitude]},
        "properties": {"especie": nome_cientifico, "familia": taxonomia.familia}
    }
    
    return PlantaIdentificada(
        id_captura=f"CAP-{image.filename}",
        taxonomia=taxonomia,
        morfologia=DadosMorfologicos(), # Placeholder para expansão futura
        geojson=geojson
    )