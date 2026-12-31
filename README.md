![Vrumbi Treino](docs/img/capa.jpg)

# Vrumbi Treino

**Treinos com GPS, plano de corrida e batimentos.** · **[Site](https://ramosbiro.github.io/vrumbi-treino/)** · [English](README.en.md)

### [⬇️ Baixar para Android](https://github.com/ramosbiro/vrumbi-treino/releases/latest)
Android 7 ou mais novo, 8 MB, 18 idiomas. Sem anúncios e sem cadastro. Depois de instalado, ele se atualiza sozinho. [Histórico de versões](CHANGELOG.md)

O Vrumbi Treino são os treinos do [Vrumbi](https://ramosbiro.github.io/vrumbi/) num aplicativo só deles, para quem quer correr, pedalar ou cuidar da saúde sem levar um GPS inteiro. Os dois usam o mesmo código: o que melhora num, melhora no outro.

<div align="center">

<img src="docs/img/corrida.webp" width="19%" alt="Resumo da corrida" /> <img src="docs/img/plano.webp" width="19%" alt="Plano de corrida" /> <img src="docs/img/zonas.webp" width="19%" alt="Zonas de batimentos" /> <img src="docs/img/treinos.webp" width="19%" alt="Meus treinos" /> <img src="docs/img/medalhas.webp" width="19%" alt="Medalhas" />

</div>

## O que ele faz

| | |
|---|---|
| 📍 **Gravação por GPS** | Percurso, ritmo, subida, cadência e parciais, com pausa automática |
| 🏃 **45 atividades** | Da corrida e da bicicleta à natação e à musculação |
| 📅 **Plano de corrida** | 5 km, 10 km, meia e maratona, com ritmos tirados das suas corridas |
| ❤️ **Batimentos** | Relógio Wear OS ou cinta Bluetooth, com tempo em cada zona |
| 🏅 **Metas e medalhas** | Por dia, por semana e por distância |
| 😴 **Saúde** | Passos, sono, peso, água e o que os seus aplicativos guardam na Conexão Saúde (Android 8 ou mais novo) |
| 📱 **Widgets** | Treino do dia, passos, treinos da semana e iniciar treino |
| 🔒 **Dados no aparelho** | Conexão Saúde (Health Connect) e GPX para trazer ou levar o histórico |

## No relógio
O arquivo `VrumbiTreino-Relogio` é o aplicativo para relógios com Wear OS: mostra os batimentos ao vivo e começa, pausa e encerra pelo pulso. Por enquanto ele se instala por cabo ou Wi-Fi, pelo modo desenvolvedor do relógio; o passo a passo está em Configurações > Relógio. Ele é o mesmo do Vrumbi, com outra identidade, e esta primeira versão ainda não foi conferida num relógio de verdade.

## Privacidade
Sem anúncios, sem cadastro e sem coleta. Percursos, batimentos e dados de saúde ficam no aparelho; a cópia de segurança em arquivo vai só para o lugar que você escolher. O backup do Android, se estiver ligado no celular, guarda os ajustes e os resumos na sua conta Google. O mapa é baixado do OpenFreeMap (e da Esri, na vista de satélite), que recebe a região mostrada, como em qualquer mapa.

## Tecnologia
JavaScript e Capacitor na tela; Java e Kotlin na gravação, nos widgets, na Conexão Saúde e no relógio; MapLibre GL no mapa.

A gravação não depende da tela: um serviço do Android recebe o GPS, os passos e os batimentos, decide a pausa automática, fala as instruções e escreve o percurso em arquivo durante o treino. A tela só mostra. O aplicativo é uma compilação separada do código do Vrumbi, e o do relógio também é o mesmo.

Arquitetura, decisões, números e limites: **[TECNOLOGIA.md](TECNOLOGIA.md)**

Mapa: OpenFreeMap, © OpenMapTiles, © OpenStreetMap.

## O site
A [página](https://ramosbiro.github.io/vrumbi-treino/) é uma corrida de 5 km numa pista de atletismo: rolar é correr, e o cronômetro é de verdade. As telas mostram um perfil de exemplo.

## Apoie
Este projeto é feito por uma pessoa só, nas horas livres, e é gratuito, sem anúncios e sem cadastro. Se ele foi útil para você, o seu apoio, de qualquer valor, ajuda a dar continuidade ao trabalho. **[Apoiar por Pix](https://ramosbiro.github.io/apoio/?lang=pt)**

---
Feito por [Leandro Ramos](https://github.com/ramosbiro) · [LinkedIn](https://www.linkedin.com/in/ramosbiro)

© 2026 Leandro Ramos. Todos os direitos reservados.
