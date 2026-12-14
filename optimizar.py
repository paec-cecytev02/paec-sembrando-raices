import os
import json
from PIL import Image, ImageOps

# --- CONFIGURACIÓN ---
CARPETA_MEDIA = "assets/media"
ARCHIVO_DATA_JS = "js/data.js"
ANCHO_MAXIMO = 1400
CALIDAD_WEBP = 80

# Mapeo directo a sus carpetas actuales dentro de assets/media/
CATEGORIAS = {
    "inauguracion": (
        "Inauguración",
        "Acto protocolario de apertura, mensaje directivo y arranque oficial de la jornada PAEC."
    ),
    "vainilla": (
        "Vainilla en el Cerro",
        "Siembra técnica de esquejes de vainilla y acondicionamiento de tutores en la zona alta del plantel."
    ),
    "quintos": (
        "Zona 5tos Semestres",
        "Reforestación y embellecimiento de jardineras y áreas verdes aledañas a las aulas."
    ),
    "fuera": (
        "Perímetro Exterior",
        "Extensión comunitaria: siembra de especies fuera del plantel para beneficio del entorno local."
    )
}

EXTENSIONES_ORIGINALES = (".jpg", ".jpeg", ".png")

def optimizar_en_sitio():
    registros_js = []
    total_procesadas = 0
    ahorro_bytes = 0

    for slug_cat, (titulo_cat, desc_cat) in CATEGORIAS.items():
        ruta_carpeta = os.path.join(CARPETA_MEDIA, slug_cat)

        if not os.path.exists(ruta_carpeta):
            print(f"[AVISO] No existe la carpeta: {ruta_carpeta}")
            continue

        # 1. Convertir originales pesados (.jpg, .png) a .webp y borrar el original pesado
        archivos = sorted(os.listdir(ruta_carpeta))
        for archivo in archivos:
            if archivo.lower().endswith(EXTENSIONES_ORIGINALES):
                ruta_orig = os.path.join(ruta_carpeta, archivo)
                nombre_base = os.path.splitext(archivo)[0]
                ruta_webp = os.path.join(ruta_carpeta, f"{nombre_base}.webp")

                try:
                    peso_antes = os.path.getsize(ruta_orig)
                    with Image.open(ruta_orig) as img:
                        img = ImageOps.exif_transpose(img)
                        if img.mode in ("RGBA", "P"):
                            img = img.convert("RGB")

                        if img.width > ANCHO_MAXIMO:
                            ratio = ANCHO_MAXIMO / float(img.width)
                            nuevo_alto = int(float(img.height) * ratio)
                            img = img.resize((ANCHO_MAXIMO, nuevo_alto), Image.Resampling.LANCZOS)

                        img.save(ruta_webp, "WEBP", quality=CALIDAD_WEBP, method=6)

                    peso_despues = os.path.getsize(ruta_webp)
                    ahorro_bytes += (peso_antes - peso_despues)

                    # Eliminar el archivo pesado original para no saturar GitHub
                    os.remove(ruta_orig)

                except Exception as e:
                    print(f"[ERROR] No se pudo procesar {archivo}: {e}")

        # 2. Renombrar ordenadamente todos los .webp finales y registrarlos en data.js
        webps_finales = sorted([
            f for f in os.listdir(ruta_carpeta)
            if f.lower().endswith(".webp")
        ])

        # Paso intermedio temporal para evitar colisiones de nombres
        for idx, archivo_webp in enumerate(webps_finales, start=1):
            os.rename(
                os.path.join(ruta_carpeta, archivo_webp),
                os.path.join(ruta_carpeta, f"temp_{idx:03d}.webp")
            )

        for idx in range(1, len(webps_finales) + 1):
            nombre_final = f"{slug_cat}_{idx:02d}.webp"
            os.rename(
                os.path.join(ruta_carpeta, f"temp_{idx:03d}.webp"),
                os.path.join(ruta_carpeta, nombre_final)
            )
            total_procesadas += 1

            registros_js.append({
                "id": f"{slug_cat}-{idx}",
                "categoria": slug_cat,
                "etiqueta": titulo_cat,
                "src": f"assets/media/{slug_cat}/{nombre_final}",
                "titulo": f"{titulo_cat} — Registro #{idx:02d}",
                "descripcion": desc_cat
            })

    # 3. Escribir js/data.js
    os.makedirs(os.path.dirname(ARCHIVO_DATA_JS), exist_ok=True)
    contenido_js = f"""// Archivo autogenerado por optimizar.py
const PAEC_GALLERY_DATA = {json.dumps(registros_js, ensure_ascii=False, indent=2)};

// Pegue aquí los IDs de YouTube (modo No Listado) de sus videos destacados
const PAEC_VIDEOS_DATA = [
  {{
    id: "vid-1",
    categoria: "inauguracion",
    titulo: "Arranque Oficial Jornada PAEC",
    youtubeId: "REEMPLAZAR_ID_YOUTUBE_1",
    descripcion: "Mensaje de bienvenida y banderazo de inicio en el CECyTEV Plantel 02."
  }},
  {{
    id: "vid-2",
    categoria: "vainilla",
    titulo: "Siembra de Vainilla en el Cerro",
    youtubeId: "REEMPLAZAR_ID_YOUTUBE_2",
    descripcion: "Trabajo colaborativo entre alumnado y técnicos de Sembrando Vida."
  }}
];
"""
    with open(ARCHIVO_DATA_JS, "w", encoding="utf-8") as f:
        f.write(contenido_js)

    mb_ahorrados = ahorro_bytes / (1024 * 1024)
    print(f"\n[ÉXITO] {total_procesadas} imágenes listas en WebP.")
    print(f"[ESPACIO LIBERADO] Se redujeron {mb_ahorrados:.2f} MB en total.")
    print(f"[ACTUALIZADO] Archivo {ARCHIVO_DATA_JS} sincronizado.")

if __name__ == "__main__":
    optimizar_en_sitio()