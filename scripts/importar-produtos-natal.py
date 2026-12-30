"""Importa somente o lote de Natal; nunca regrava as 55 ofertas anteriores.

Fonte: produtos natal.docx. Precos revisados na ordem do Word, em centavos.
Nos kits prontos, a legenda foi transcrita da imagem e o preco vem do Word.
Os oito boxes inicialmente sem preco tiveram os valores confirmados pela loja.
Requer Pillow. Execute na raiz: python scripts/importar-produtos-natal.py.
O JSON gerado pode ser editado manualmente; nao reimporte apos correcoes locais.
Para acrescentar apenas os oito boxes: use --somente-confirmados.
"""
from io import BytesIO
import argparse
import json
from pathlib import Path
from zipfile import ZipFile
import unicodedata
import re
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "public/campanhas/aniversario-natal/produtos"

# Cada linha associa explicitamente a foto ao produto e ao preco abaixo dela.
# Campos: imagem, titulo, marca, valor, descricao. Nenhum preco e inferido.
PRESENTES = [
    (63, "Lily Creme Acetinado + Ferrero Rocher", "O Boticário", 19799, "Creme acetinado hidratante desodorante corporal Lily com Ferrero Rocher, preparado para presentear."),
    (7, "Tododia: sabonete líquido em gel + creme corporal", "Natura", 9999, "Sabonete líquido em gel e creme para o corpo em uma cesta para presente."),
    (13, "Kit Tododia: creme + Body Splash + sabonetes", "Natura", 16799, "Kit Natura Tododia com creme para o corpo, Body Splash e sabonetes em barra."),
    (32, "Kit Biografia: perfume + miniatura + hidratante", "Natura", 29799, "Creme hidratante, perfume em miniatura e perfume Biografia de 100 ml."),
    (48, "Kit Cuide-se Bem: Body Splash + loção", "O Boticário", 18799, "Body Splash e loção hidratante Cuide-se Bem Pessegura, em uma apresentação para presente."),
    (65, "Kit Homem Sagaz: perfume + miniatura", "Natura", 28799, "Perfume Homem Sagaz de 100 ml com miniatura de 25 ml."),
    (55, "Box Tododia Cereja Negra e Praliné + bombons", "Natura", 15799, "Body Splash e creme para o corpo Tododia Cereja Negra e Praliné, com caixa de bombons."),
    (24, "Kit Nativa Spa: Body Splash + hidratante + óleo", "O Boticário", 29999, "Body Splash, hidratante corporal e óleo Nativa Spa em uma caixa para presente."),
    (36, "Coffee Seduction + caixa de bombons", "O Boticário", 24999, "Perfume Coffee Seduction acompanhado de uma caixa de bombons."),
    (49, "Zaad Eau de Parfum + bombons Alpino", "O Boticário", 37999, "Perfume Zaad Eau de Parfum com bombons Alpino em uma caixa para presente."),
    (39, "Floratta Gold + Ferrero Rocher", "O Boticário", 20999, "Perfume Floratta Gold acompanhado de Ferrero Rocher."),
    (64, "Kit Tododia: Body Splash + creme + sabonetes", "Natura", 19799, "Body Splash, creme para o corpo e sabonetes em barra Natura Tododia em uma cesta para presente."),
    (70, "Kit Wepink Liberté Exclusif + bombons", "Wepink", 29799, "Body Splash, Body Cream e perfume Liberté Exclusif, acompanhados de uma caixa de bombons."),
    (16, "Homem Sagaz + Shower Gel 4 em 1", "Natura", 27799, "Perfume Homem Sagaz de 100 ml e Shower Gel 4 em 1 para cabelo, barba, rosto e corpo."),
    (5, "Kit Biografia: perfume + miniatura + sabonete", "Natura", 27999, "Perfume Biografia de 100 ml, miniatura de 25 ml e sabonete em barra."),
    (15, "Tododia Framboesa e Pimenta Vermelha + sabonete", "Natura", 12999, "Body Splash Framboesa e Pimenta Vermelha com sabonete, em uma caixa para presente."),
    (26, "Tododia Néctar de Mel + sabonetes", "Natura", 14999, "Body Splash Néctar de Mel acompanhado de sabonetes."),
]

# Somente os oito produtos dentro da secao de R$ 99,99 recebem Pix/especie.
UNICO99 = [
    (40, "Kit Tododia: Body Splash + creme corporal", "Natura", 9999, "Kit Natura Tododia com Body Splash e creme para o corpo."),
    (27, "Deo Corporal Biografia + Ferrero Rocher", "Natura", 9999, "Deo Corporal Biografia com Ferrero Rocher, em uma caixa para presente."),
    (43, "Kit masculino anticaspa 2 em 1", "O Boticário", 9999, "Kit masculino com shampoo 2 em 1 anticaspa."),
    (23, "Deo Corporal Biografia feminino + Alpino", "Natura", 9999, "Deo Corporal feminino Biografia acompanhado de bombons Alpino."),
    (30, "Box creme corporal + caixa de bombons", "Natura", 9999, "Creme para o corpo e caixa de bombons em um box para presente."),
    (72, "Tododia creme corporal + Raffaello", "Natura", 9999, "Creme para o corpo Natura Tododia acompanhado de uma caixa de bombons Raffaello."),
    (50, "Ekos creme corporal + caixa de bombons", "Natura", 9999, "Creme para o corpo Natura Ekos acompanhado de uma caixa de bombons."),
    (4, "Tododia: sabonete líquido + barra + bombons", "Natura", 9999, "Sabonete líquido, sabonete em barra e caixa de bombons em um presente completo."),
]

# A foto da linha Al Khaleej representa alternativas, nao um combo de seis.
ARABES = [
    (9, "Sabah Al Ward", "Al Wataniah", 19799, "Sabah Al Ward, da Al Wataniah. Uma das opções da seleção de perfumes árabes por R$ 197,99 cada."),
    (35, "Amnia", "Al Wataniah", 19799, "Amnia, da Al Wataniah. Uma das opções da seleção de perfumes árabes por R$ 197,99 cada."),
    (46, "Ameerat Al Arab", "Asdaaf", 19799, "Ameerat Al Arab, da Asdaaf. Uma das opções da seleção de perfumes árabes por R$ 197,99 cada."),
    (10, "Perfumes Al Khaleej: escolha sua fragrância", "Al Khaleej", 19799, "Jabal, Jalala, Satie, Jawhara, Tamiyn ou Bahr: escolha entre as fragrâncias da linha Al Khaleej mostradas na foto. R$ 197,99 cada; o valor corresponde a uma unidade, não ao conjunto."),
]

# Descricoes das artes, sem o codigo de referencia e sem precos internos.
# O mesmo Eudora Kiss Me Cabernet aparece duas vezes no Word; entra uma vez.
PRONTOS = [
    (8, "Nativa Spa Jasmim Sambac (2 itens)", "O Boticário", 16499, "Kit premium da clássica linha Nativa Spa Jasmim Sambac, com dois itens embalados em uma caixa especial."),
    (14, "Cuide-se Bem Deleite (4 itens)", "O Boticário", 14999, "Um presente criativo, carinhoso e doce, com quatro itens de Cuide-se Bem Deleite em caixa especial."),
    (68, "Zaad (2 itens)", "O Boticário", 37999, "Kit premium para os amantes de Zaad, unindo perfumação e frescor com os itens mais desejados da marca."),
    (17, "Floratta Red Passion e Nativa Spa (2 itens)", "O Boticário", 24999, "Presenteie com criatividade ao unir hidratação intensa e fragrância inesquecível em duas linhas icônicas."),
    (58, "Malbec Gold (3 itens)", "O Boticário", 28999, "Kit premium com a fragrância Malbec Gold em dois itens, com porta-perfume prático para levar por onde for."),
    (20, "Liz (3 itens)", "O Boticário", 21499, "Kit premium com os itens clássicos da fragrância Liz, embalados em uma caixa especial para presentear."),
    (12, "Cuide-se Bem Pessegura (2 itens)", "O Boticário", 5999, "Kit presente charmoso e criativo com a fragrância Cuide-se Bem Pessegura em dois itens especiais."),
    (60, "Celebre Masculino (2 itens)", "O Boticário", 11499, "Esse Fougère Amadeirado masculino convida a descobrir os melhores motivos para celebrar todos os dias."),
    (18, "Lily Soleil (2 itens)", "O Boticário", 12499, "Kit premium com exclusivo Body Splash da fragrância Lily Soleil e loção corporal. Um presente inesquecível!"),
    (62, "Malbec (3 itens)", "O Boticário", 23999, "Kit premium com três itens de Malbec, grande ícone da perfumaria masculina, embalados em caixa especial."),
    (74, "Instance Morango Irresistível (2 itens)", "Eudora", 4999, "Experimente o toque aveludado e a fragrância frutal romântica de morango e surpreenda para encantar a pele."),
    (37, "Malbec Magnetic (2 itens)", "O Boticário", 5999, "Kit exclusivo que une praticidade, proteção e a perfumação enigmática e marcante de Malbec Magnetic."),
    (71, "Splashes Cuide-se Bem (3 itens)", "O Boticário", 11999, "Kit exclusivo e criativo para presentear e encantar, com versão viagem de 3 splashes Cuide-se Bem clássicos."),
    (25, "Coffee Woman Seduction (2 itens)", "O Boticário", 22999, "Luxo, sensualidade e elegância em um presente que vai marcar momentos especiais com alguém especial para você."),
    (34, "Impression For Man (2 itens)", "Eudora", 6999, "Combine a força do Body Spray ao cuidado do Gel de Barba para uma rotina prática e de presença marcante."),
    (69, "Diva Esplêndida (3 itens)", "Eudora", 12499, "Unindo perfumação marcante, hidratação corporal e gloss preenchedor para destacar seu brilho magnético."),
    (6, "Lily (3 itens)", "O Boticário", 29499, "Kit único de três itens de Lily com fragrância da linha e toque acetinado, embalados em uma caixa especial."),
    (2, "Eudora Duo Body Sprays (2 itens)", "Eudora", 6999, "Desfrute de perfumação prática e proteção diária com duas fragrâncias icônicas para renovação onde estiver."),
    (29, "Malbec EdP (3 itens)", "O Boticário", 32999, "Kit premium de Eau de Parfum Malbec e mais dois itens de cuidados com a mesma fragrância da linha."),
    (3, "Uomini Black (3 itens)", "O Boticário", 22999, "Kit premium com dois itens com fragrância Uomini Black e lata exclusiva, para presentear com sofisticação."),
    (56, "Boticollection Portinari (2 itens)", "O Boticário", 20999, "O Kit Presente do clássico oriental amadeirado mais autocuidado com o óleo de grooming. O presente ideal para encantar!"),
    (21, "Lily Acetinados (2 itens)", "O Boticário", 19999, "Kit único de dois itens de Lily com fragrância da linha e toque acetinado, embalados em uma caixa especial."),
    (38, "Lily Cuidados (2 itens)", "O Boticário", 7999, "Kit premium com o melhor dos cuidados de Lily, entregando sofisticação e perfumação em caixa especial."),
    (61, "Egeo Dolce (2 itens)", "O Boticário", 16999, "Kit para os amantes de Egeo Dolce, com a fragrância doce irresistível e itens guardados em caixa especial."),
    (54, "Elysée (2 itens)", "O Boticário", 37499, "Kit presente para os amantes de Elysée, unindo perfumação e hidratação com os itens mais desejados da marca."),
    (11, "Kiss Me Cabernet (2 itens)", "Eudora", 11999, "Sinta a perfumação Oriental Floral e a hidratação aveludada em um ritual único, envolvente e inesquecível."),
    (53, "Instance Frutas Vermelhas (2 itens)", "Eudora", 6999, "O Kit Instance Frutas Vermelhas une hidratação e fragrância alegre para destacar sua pele diariamente."),
    (42, "Instance Obsessão por Baunilha Mini (2 itens)", "Eudora", 6999, "Hidratação profunda e perfumação oriental envolvente em formato mini. O kit ideal para cuidar de si mesma."),
    (1, "Club 6 Voyage (2 itens)", "Eudora", 15999, "Combine a perfumação marcante e a proteção antitranspirante para uma rotina de sofisticação e presença."),
    (66, "Duo Body Spray Masculino (2 itens)", "Eudora", 6999, "O Kit Presente Duo Body Spray traz proteção e as fragrâncias de sucesso Impression e Intention em uma caixa de presente exclusiva."),
    (44, "Zaad Intense (2 itens)", "O Boticário", 32499, "Um kit especial com 2 itens de Zaad Intense, trazendo perfumação, cuidado e proteção para o dia a dia."),
    (67, "O.U.I Iconique 001: perfume + Creme à Raser", "O.U.I", 38699, "Descubra a noite parisiense com este combo Iconique 001, para uma experiência masculina irreverente e perfumada. Eau de Parfum 75 ml e Creme à Raser 100 g."),
    (28, "Cuide-se Bem Deleite (2 itens)", "O Boticário", 6999, "Com dois itens da fragrância de sucesso Cuide-se Bem Deleite, para presentear e surpreender com uma embalagem especial."),
    (73, "Egeo Choc (2 itens)", "O Boticário", 16999, "O presente de Egeo Choc: uma rotina doce que transforma o dia a dia em momentos deliciosos."),
    (33, "Floratta Rosé (2 itens)", "O Boticário", 18999, "Kit que presenteia a sua pessoa especial com toque floral romântico, pele macia e cheirinho apaixonante."),
    (57, "Siàge Nutri Rosé (3 itens)", "Eudora", 16999, "Garanta nutrição profunda e restauração intensa aos fios com este ritual capilar completo e surpreendente."),
]

# Precos confirmados na conversa. Acrescentados ao final para preservar IDs,
# fotos, legendas e curadorias dos 65 registros ja aprovados (56 a 120).
CONFIRMADOS = [
    (59, "Box Nativa Spa Orquídea Noire + refil", "O Boticário", 16799, "Box Nativa Spa Orquídea Noire com hidratante corporal de 400 ml e refil, em uma caixa para presente."),
    (19, "Box Nativa Spa Baunilha Exclusive", "O Boticário", 19999, "Creme hidratante e óleo Nativa Spa Baunilha Exclusive em uma caixa para presente."),
    (51, "Box Lily + desodorante aerossol", "O Boticário", 19999, "Creme acetinado Lily e desodorante antitranspirante aerossol, em uma caixa para presente."),
    (45, "Box Orquídea Lumière + bombons Lacta", "O Boticário", 23799, "Body Splash e hidratante Nativa Spa Orquídea Lumière acompanhados de uma caixa de bombons Lacta."),
    (31, "Box Botica 214 Golden Gardênia + boné", "O Boticário", 24999, "Perfume Botica 214 Golden Gardênia e boné em uma caixa para presente."),
    (41, "Box Wepink VF Golden + Body Cream + caneca", "Wepink", 26999, "Perfume VF Golden, Body Cream Wepink e caneca, em um box para presente."),
    (52, "Box Zaad Eau de Parfum + carteira", "O Boticário", 37999, "Perfume Zaad Eau de Parfum acompanhado de uma carteira em uma caixa para presente."),
    (47, "Box Scarlette Wepink + Body Cream + Ferrero e Pringles", "Wepink", 29999, "Perfume Scarlette Wepink, Body Cream Wepink, Ferrero Rocher e batata Pringles em um box para presente."),
]

def dinheiro(valor):
    return f"R$ {valor // 100},{valor % 100:02d}"

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--somente-confirmados", action="store_true", help="Acrescenta so os oito boxes; nao regrava os registros ja cadastrados.")
    args = parser.parse_args()
    DEST.mkdir(parents=True, exist_ok=True)
    catalog = ROOT / "src/data/natalCatalogo.json"
    records = json.loads(catalog.read_text(encoding="utf-8")) if args.somente_confirmados else []
    existentes = {record["importKey"] for record in records}
    confirmados_ids = {row[0] for row in CONFIRMADOS}
    groups = [("presentes-natal", CONFIRMADOS)] if args.somente_confirmados else [
        ("presentes-natal", PRESENTES), ("preco-99", UNICO99),
        ("arabes-197", ARABES), ("kits-prontos", PRONTOS),
        ("presentes-natal", CONFIRMADOS),
    ]
    with ZipFile(ROOT / "produtos natal.docx") as archive:
        media = {Path(name).stem: name for name in archive.namelist() if name.startswith("word/media/")}
        for collection, rows in groups:
            for image_id, title, brand, value, description in rows:
                import_key = f"natal-word-image{image_id}"
                if import_key in existentes:
                    continue
                name = media[f"image{image_id}"]
                image = ImageOps.exif_transpose(Image.open(BytesIO(archive.read(name)))).convert("RGB")
                if collection == "kits-prontos":
                    # Extrai apenas a area fotografica da arte, sem titulo/codigo.
                    # A descricao vira texto acessivel; nao e um screenshot ilegivel.
                    w, h = image.size
                    image = image.crop((0, round(h * .265), w, round(h * .85)))
                slug = re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFKD", title).encode("ascii", "ignore").decode().lower()).strip("-")
                number = max([55] + [record["numero"] for record in records]) + 1
                filename = f"{number}-{slug}"
                large = ImageOps.contain(image, (960, 1280), Image.Resampling.LANCZOS)
                small = ImageOps.contain(image, (480, 640), Image.Resampling.LANCZOS)
                large.save(DEST / f"{filename}.webp", quality=84, method=6)
                small.save(DEST / f"{filename}-480.webp", quality=80, method=6)
                note = "o box" if image_id in confirmados_ids else "cada" if collection == "arabes-197" else "o kit no Pix ou em espécie" if collection == "preco-99" else "o kit"
                profiles = ["perfume", "presentear"] if collection == "arabes-197" else ["presentear"]
                if value <= 10000:
                    profiles.append("ate-100")
                records.append({"numero": number, "title": title, "brand": brand, "genero": "unissex", "category": "perfume" if collection == "arabes-197" else "kit", "collection": collection, "price": dinheiro(value), "priceValue": value, "priceNote": note, "summary": description, "description": description, "profiles": profiles, "image": f"/campanhas/aniversario-natal/produtos/{filename}.webp", "thumbnail": f"/campanhas/aniversario-natal/produtos/{filename}-480.webp", "width": large.width, "height": large.height, "alt": f"{title}, foto do catálogo da Bússola", "illustrative": collection == "kits-prontos", "importKey": f"natal-word-image{image_id}", "sourceImage": Path(name).name})
                if image_id in confirmados_ids:
                    records[-1]["importBatch"] = "boxes-confirmados"
                existentes.add(import_key)
    assert len(records) == 73
    assert len({x["sourceImage"] for x in records}) == 73
    (ROOT / "src/data/natalCatalogo.json").write_text(json.dumps(records, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (ROOT / "src/data/natal-pendencias.md").write_text("# Valores dos boxes confirmados\n\nOs oito precos foram informados pela loja e os boxes estao no catalogo. Nao ha produtos aguardando preco.\n\n" + "\n".join(f"- {row[1]}: {dinheiro(row[3])} o box." for row in CONFIRMADOS) + "\n\nO Kiss Me Cabernet repetido no Word continua cadastrado apenas uma vez.\n", encoding="utf-8")
    print(f"{len(records)} ofertas de Natal. Oito boxes confirmados; os 55 produtos antigos permanecem intactos.")

if __name__ == "__main__":
    main()
