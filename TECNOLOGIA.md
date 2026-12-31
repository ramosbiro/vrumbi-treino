# Vrumbi Treino: como é feito

[English](TECHNOLOGY.md) · [Voltar ao README](README.md)

O Vrumbi Treino grava treinos com GPS, passos e batimentos no Android, com um aplicativo para relógios Wear OS. É feito com o mesmo código do [Vrumbi](https://github.com/ramosbiro/vrumbi). O difícil é manter uma gravação confiável por horas, com a tela apagada, um sensor que erra e um sistema que fecha aplicativos para poupar bateria.

O código é fechado. Este documento descreve a arquitetura e as decisões. A versão publicada é a 0.2.0; as contagens foram feitas no código da versão 0.1.0.

## Tecnologias

| Camada | Tecnologia | Por que foi escolhida |
|---|---|---|
| Interface e análise | JavaScript (módulos ES), Vite | As mesmas telas de treino do Vrumbi, sem cópia |
| Casca Android | Capacitor 8 | Une as telas web aos plugins nativos |
| Gravação | Serviço em primeiro plano, em Java | Continua com a tela apagada e com a página fechada |
| Saúde | Conexão Saúde (Health Connect), em Kotlin | O repositório padrão do Android, com uma permissão por tipo de dado |
| Batimentos | Bluetooth LE, perfil padrão Heart Rate | Funciona com cintas de várias marcas |
| Relógio | Kotlin, Health Services, Wearable Data Layer | Usa os sensores do próprio relógio |
| Mapa | MapLibre GL JS com OpenFreeMap | Mapa vetorial, claro e escuro |
| Widgets e backup | Java, WorkManager | Funcionam com o aplicativo fechado |

## Arquitetura

```mermaid
flowchart LR
  GPS["GPS do celular"] --> SERVICE["Serviço de gravação (Java)"]
  STEP["Passos, barômetro, acelerômetro"] --> SERVICE
  BLE["Cinta de batimentos (Bluetooth)"] --> SERVICE
  WATCH["App Wear OS"] -->|"batimentos, posição, distância"| SERVICE
  SERVICE --> FILE["Arquivo do treino"]
  SERVICE --> COACH["Treinador por voz"]
  SERVICE -->|"estado ao vivo"| PAGE["Telas (WebView)"]
  FILE --> ANALYSIS["Análise em JavaScript"]
  PAGE --> ANALYSIS
  ANALYSIS --> HC["Conexão Saúde"]
  ANALYSIS --> HIST["Histórico, metas e plano"]
```

O serviço é o dono do treino. Ele recebe os sensores, descarta leituras ruins, soma distância e tempo e escreve cada ponto em um arquivo no celular. A página pergunta o estado e o desenha. Se a página é fechada ou recriada, o treino não percebe.

Quando o treino termina, o núcleo em JavaScript lê o arquivo e calcula parciais, elevação, zonas e recordes. Se a pessoa permitir, a atividade também é salva na Conexão Saúde.

## Decisões de engenharia

**1. A gravação pertence a um serviço, não à tela.**
Problema: o Android pode destruir a página a qualquer momento para liberar memória. Solução: um serviço em primeiro plano registra cada ponto aceito em um arquivo de texto e grava no armazenamento a intervalos curtos. Ao abrir, o aplicativo compara os arquivos com o histórico e traz o que falta. Consequência: se o aplicativo fecha no meio, a parte gravada aparece no histórico depois. O mesmo caminho atende os treinos começados no relógio com o aplicativo do celular fechado.

**2. O ponto ruim do GPS é recusado antes de virar distância.**
Problema: o GPS salta entre prédios, e alguns celulares informam velocidade zero com a pessoa andando. Solução: leituras com erro acima de 30 m são descartadas, assim como saltos impossíveis para aquela atividade. Quando a velocidade falta ou vem zerada, ela é calculada pelo deslocamento. A pausa automática age depois de 6 segundos abaixo da velocidade mínima da atividade. Consequência: a distância e o ritmo não crescem com a pessoa parada, e corrida e bicicleta usam limites diferentes.

**3. O treinador por voz roda dentro do serviço.**
Problema: as instruções de ritmo, intervalo e batimentos importam mais com o celular no bolso. Solução: antes do início, a página entrega a configuração e as frases já traduzidas. O serviço confere os alvos a cada segundo e fala, apita ou vibra. Consequência: o treinador funciona com a tela apagada, e o código nativo não precisa de traduções próprias.

**4. Celular e relógio se completam.**
Problema: com duas fontes de posição e distância, o total poderia contar em dobro. Solução: cada valor tem uma ordem de preferência. O GPS do celular prevalece; a posição do relógio entra quando o celular está há 4 segundos sem resposta ou quando a atividade não usa o GPS dele. Nas atividades em ambiente fechado, a distância do relógio vale mais que a estimada pelos passos. Consequência: o celular pode ficar na beira da piscina enquanto o relógio mede.

**5. A detecção automática começa primeiro e confirma depois.**
Problema: esperar dez minutos para ter certeza perde o começo da caminhada; começar a qualquer sinal grava viagens de carro. Solução: a gravação começa quando o Android percebe o movimento, e o primeiro minuto é uma conferência. Acelerômetro, cadência dos passos e sinais de carro confirmam a atividade ou a descartam sem deixar registro no histórico. Consequência: o começo é preservado, e os falsos positivos mais comuns desaparecem.

**6. O plano de corrida sai das corridas da própria pessoa.**
Problema: um plano com ritmos fixos é fácil para uns e impossível para outros. Solução: a melhor corrida recente dá uma estimativa do condicionamento (VDOT, de Jack Daniels), e dela saem os ritmos das corridas leves, de limiar e intervaladas. Sem uma corrida, há um teste de 12 minutos (Cooper). Consequência: os ritmos são recalculados quando o condicionamento muda, e cada dia do plano abre com o alvo e as etapas prontos no treinador.

**7. Dois aplicativos no celular, um código no relógio.**
Problema: o Wear OS só deixa relógio e celular conversarem quando os dois têm a mesma identidade e assinatura. Solução: o aplicativo do relógio é compilado duas vezes do mesmo código, uma para o Vrumbi e outra para o Vrumbi Treino, sem rota e clima na segunda. O aplicativo do celular segue a mesma ideia: outra compilação, com página de entrada própria e poucos módulos trocados. Consequência: não há versão paralela para manter.

## Números

| O que foi contado (código 0.1.0) | Valor |
|---|---|
| Atividades no catálogo | 45 |
| Módulos JavaScript alcançados pelo aplicativo, sem traduções | 108, cerca de 27.800 linhas |
| Destes, escritos só para este aplicativo | 5, cerca de 270 linhas |
| Classes nativas compartilhadas com o Vrumbi | 27, cerca de 5.900 linhas |
| Classes nativas só deste aplicativo | 10, cerca de 170 linhas |
| Aplicativo do relógio (Kotlin, código comum) | 14 arquivos, cerca de 2.800 linhas |
| Idiomas | 18 |
| Tamanho do APK 0.2.0 | 8,4 MB |

As linhas incluem comentários.

## Qualidade e publicação

- **Importação:** o aplicativo lê GPX, TCX, FIT e KML, inclusive dentro de arquivos ZIP. O leitor de FIT é próprio.
- **Publicação:** um script se recusa a publicar se a versão no código, na compilação e no APK não é a mesma. O aplicativo do celular e o do relógio saem juntos, na mesma versão.
- **Atualização:** o aplicativo confere o SHA-256, o pacote, a assinatura e a versão do arquivo antes de instalar, e não instala durante um treino.
- **APK:** o código e os recursos sem uso são retirados do aplicativo do celular na compilação (R8).
- **Testes:** não há testes automatizados da gravação. A conferência é manual.

## Privacidade e segurança

- Não há cadastro, publicidade nem ferramenta de análise de uso.
- Percursos, batimentos e dados de saúde não são enviados a nenhum servidor do Vrumbi.
- O serviço de mapa recebe a região mostrada e o endereço IP, como em qualquer mapa da internet. A vista de satélite usa imagens da Esri.
- O backup em arquivo vai para o lugar que a pessoa escolher. O backup do Android, quando ativo no celular, guarda os ajustes e os resumos na conta Google da pessoa, sem os arquivos dos percursos.
- Os nomes importados são limpos antes de aparecer na tela, porque um arquivo de fora não é confiável.

| Permissão | Para quê |
|---|---|
| Localização | Percurso, ritmo e distância durante o treino |
| Atividade física | Passos, cadência e detecção automática |
| Bluetooth | Cinta de batimentos; não é usado para descobrir a localização |
| Conexão Saúde | Ler e salvar treinos e dados de saúde, tipo por tipo; opcional |
| Notificações | Treino ao vivo e controles |
| Câmera | Foto do treino; opcional |
| Instalar pacotes | Atualização do próprio aplicativo |

## Limites conhecidos

- O aplicativo do relógio ainda não foi conferido em um relógio de verdade, e a instalação é feita pelo modo desenvolvedor.
- Na detecção automática, o Android não libera o GPS em segundo plano. O percurso começa só quando a pessoa abre o aplicativo.
- Calorias, condicionamento e tempos previstos são estimativas, não medidas médicas.
- O mapa precisa de internet. A gravação, não.
- A Conexão Saúde exige Android 8 ou mais novo.
- Alguns fabricantes fecham serviços em segundo plano mesmo assim; o aplicativo orienta a pessoa a liberar a restrição de bateria.
- O código compartilhado ainda traz módulos que este aplicativo não mostra.

## Licença e créditos

© 2026 Leandro Ramos. Todos os direitos reservados. O aplicativo não é de código aberto. Os componentes de terceiros mantêm as próprias licenças.

| Componente ou fonte | Licença ou crédito |
|---|---|
| Capacitor, Three.js, mp4-muxer | MIT |
| MapLibre GL JS, PMTiles, pbf, vector-tile | BSD de 3 cláusulas |
| Sofia Sans, fonte do site | [SIL Open Font License 1.1](docs/fontes) |
| Ícones Material | Apache 2.0 |
| Mapa | OpenFreeMap, © OpenMapTiles, © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL) |
| Imagens de satélite | Esri, Maxar, Earthstar Geographics |
| Gasto de energia das atividades | Compêndio de Atividades Físicas |

Também são usados, do Google: AndroidX, Health Connect, Health Services e Google Play services.
