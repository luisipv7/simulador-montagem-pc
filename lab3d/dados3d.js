/* MontaPC 3D – textos das peças e missões por aula.
   Este arquivo pode ser editado à vontade (não precisa recompilar nada).
   Tipos de missão: tour, encontre, camadas, hierarquia, termico, montar, descarte.
   Peças: use os ids da lista PECAS3D (ex.: 'cpu', 'ram1', 'gpu', 'conATX24'). */
'use strict';

window.PECAS3D = {
  gabinete: { nome: 'Gabinete', funcao: 'Estrutura que protege as peças, organiza o fluxo de ar e prende tudo no lugar.', detalhe: 'Este é um gabinete torre (mid tower) para placas ATX, com frente perfurada para entrada de ar, gaiola para discos e espaço para a fonte embaixo.', aula: '07' },
  tampa: { nome: 'Tampa lateral de vidro', funcao: 'Fecha o gabinete e direciona o fluxo de ar.', detalhe: 'Mesmo sendo de vidro temperado, a tampa ajuda a manter o fluxo de ar correto e protege contra poeira e acidentes.', aula: '14' },
  botaoPower: { nome: 'Botão liga/desliga', funcao: 'Envia um sinal à placa-mãe pelo conector F_PANEL para ligar o PC.', detalhe: 'O botão não liga a energia diretamente: ele "avisa" a placa-mãe, que pede para a fonte ligar.', aula: '05' },
  usbFrontal: { nome: 'Portas USB frontais', funcao: 'Conexão rápida de pendrives e periféricos.', detalhe: 'Ligadas à placa-mãe pelo conector interno USB. Cuidado com pendrives desconhecidos!', aula: '11' },
  pendrive: { nome: 'Pendrive', funcao: 'Armazenamento portátil com memória flash (não volátil).', detalhe: 'É dispositivo de entrada e saída: grava e lê dados. Um pendrive de 64 GB guarda o mesmo que cerca de 44 mil disquetes de 1,44 MB.', aula: '06' },
  placaMae: { nome: 'Placa-mãe', funcao: 'Liga todos os componentes entre si e distribui energia e dados.', detalhe: 'Formato ATX (30,5 × 24,4 cm). Tem soquete do processador, slots de memória e de expansão, conectores de energia, chipset e o chip do firmware UEFI.', aula: '12' },
  soquete: { nome: 'Soquete do processador', funcao: 'Encaixe onde o processador é instalado.', detalhe: 'Cada placa aceita um tipo de soquete (ex.: LGA1700 da Intel, AM5 da AMD). Processador e placa precisam ter o mesmo soquete.', aula: '12' },
  dimm: { nome: 'Slot de memória (DIMM)', funcao: 'Encaixe dos pentes de memória RAM.', detalhe: 'Esta placa usa DDR4. Com 2 pentes, use os slots A2 e B2 para ativar o dual channel (dois canais de memória trabalhando juntos).', aula: '10' },
  slotPCIe: { nome: 'Slot PCI Express x16', funcao: 'Encaixe da placa de vídeo.', detalhe: 'O PCIe x16 tem 16 vias de comunicação com o processador. É o barramento mais rápido para placas de expansão.', aula: '12' },
  slotPCIe1: { nome: 'Slot PCI Express x1', funcao: 'Encaixe para placas menores (rede Wi-Fi, som, captura).', detalhe: 'Mesmo barramento PCIe, mas com apenas 1 via.', aula: '12' },
  slotM2: { nome: 'Slot M.2', funcao: 'Encaixe do SSD M.2 NVMe, preso por um parafuso.', detalhe: 'O M.2 NVMe usa vias PCIe diretas: muito mais rápido que o SATA.', aula: '12' },
  vrm: { nome: 'VRM e dissipadores', funcao: 'Reguladores que convertem os 12 V da fonte na tensão baixa que o processador usa (cerca de 1,2 V).', detalhe: 'Esquentam bastante, por isso ficam sob dissipadores metálicos.', aula: '12' },
  chipset: { nome: 'Chipset', funcao: 'Controla USB, SATA, rede e outras portas, e conversa com o processador.', detalhe: 'Antigamente havia ponte norte e ponte sul; hoje o controlador de memória fica dentro da CPU e o chipset cuida do resto da E/S.', aula: '12' },
  ioShield: { nome: 'Painel traseiro de E/S', funcao: 'Concentra as portas da placa-mãe: USB, vídeo, rede e áudio.', detalhe: 'Fica encaixado na abertura traseira do gabinete (espelho).', aula: '11' },
  portUSB: { nome: 'Portas USB-A', funcao: 'Conectam teclado, mouse, pendrive, impressora…', detalhe: 'USB azul geralmente indica USB 3.x (5 Gb/s ou mais). É barramento serial de entrada e saída.', aula: '11' },
  portHDMI: { nome: 'Saída HDMI (vídeo integrado)', funcao: 'Saída de vídeo e áudio do processador.', detalhe: 'Só funciona se o processador tiver vídeo integrado. Com placa de vídeo, ligue o monitor nela!', aula: '11' },
  portDP: { nome: 'DisplayPort (vídeo integrado)', funcao: 'Saída de vídeo digital de alta resolução.', detalhe: 'Muito usada em monitores de alta taxa de atualização.', aula: '11' },
  portRJ45: { nome: 'Porta de rede RJ-45', funcao: 'Conexão com a rede cabeada (internet).', detalhe: 'Placa de rede Gigabit: até 1 bilhão de bits por segundo. É entrada e saída.', aula: '11' },
  portUSBC: { nome: 'Porta USB-C', funcao: 'Conector USB reversível, rápido e moderno.', detalhe: 'Pode transportar dados, vídeo e energia, conforme a placa.', aula: '11' },
  portAudio: { nome: 'Conectores de áudio', funcao: 'Verde: saída para fones/caixas • Rosa: microfone (entrada) • Azul: entrada de linha.', detalhe: 'Exemplo perfeito de que a mesma placa tem portas de entrada e de saída.', aula: '11' },
  conATX24: { nome: 'Conector ATX de 24 pinos', funcao: 'Recebe a energia principal da fonte (+3,3 V, +5 V, +12 V).', detalhe: 'Sem este cabo, a placa-mãe não liga: nenhuma luz, nenhuma ventoinha.', aula: '14' },
  conEPS: { nome: 'Conector EPS de 8 pinos (CPU)', funcao: 'Alimenta o processador.', detalhe: 'Fica no canto superior esquerdo. Sem ele, as ventoinhas giram mas o LED CPU acende e não há imagem.', aula: '14' },
  conCPUFAN: { nome: 'Conector CPU_FAN', funcao: 'Liga e controla a ventoinha do cooler (4 pinos com PWM).', detalhe: 'Sem ele aparece o aviso "CPU Fan Error" e o processador pode superaquecer.', aula: '13' },
  conSATA: { nome: 'Portas SATA', funcao: 'Ligam HDs, SSDs SATA e drives ópticos.', detalhe: 'SATA 6 Gb/s. O disco também precisa do cabo de energia SATA da fonte.', aula: '12' },
  conFPANEL: { nome: 'Conector F_PANEL (painel frontal)', funcao: 'Liga botão power, reset e LEDs do gabinete.', detalhe: 'Siga o manual: POWER SW, RESET SW, POWER LED + e −, HDD LED.', aula: '14' },
  conUSB: { nome: 'Conector USB interno', funcao: 'Liga as portas USB frontais do gabinete.', aula: '12' },
  bateria: { nome: 'Bateria CMOS (CR2032)', funcao: 'Mantém o relógio e as configurações do UEFI quando o PC está desligado da tomada.', detalhe: 'Tem cerca de 3 V. Data e hora erradas a cada vez que liga = bateria fraca. Descarte em coleta especial!', aula: '13' },
  chipUEFI: { nome: 'Chip do firmware UEFI (BIOS)', funcao: 'Guarda o firmware que inicia o computador, faz o POST e chama o sistema operacional.', detalhe: 'Também guarda configurações como ordem de boot, Inicialização Segura (Secure Boot) e TPM.', aula: '05' },
  cpu: { nome: 'Processador (CPU)', funcao: 'Executa as instruções dos programas: busca, decodifica e executa.', detalhe: '6 núcleos a 4,6 GHz (4,6 bilhões de ciclos por segundo). Dentro dele ficam a ULA, a unidade de controle, os registradores e as memórias cache.', curiosidade: 'Um processador atual tem bilhões de transistores em poucos centímetros quadrados. O ENIAC, de 1946, tinha cerca de 17 mil válvulas.', aula: '09' },
  cooler: { nome: 'Cooler do processador', funcao: 'Retira o calor do processador: base de cobre, heatpipes, aletas de alumínio e ventoinha.', detalhe: 'Precisa de pasta térmica entre ele e o processador. Poeira nas aletas faz a temperatura subir muito.', aula: '13' },
  ram: { nome: 'Memória RAM DDR4', funcao: 'Memória principal: guarda os programas e dados em uso.', detalhe: 'É volátil: apaga tudo quando o PC desliga. Dois pentes de 16 GB em dual channel = 32 GB.', curiosidade: '16 GB são cerca de 137 bilhões de bits, cada um guardado como uma carga elétrica minúscula.', aula: '10' },
  m2: { nome: 'SSD M.2 NVMe', funcao: 'Armazenamento principal: guarda o sistema operacional e os arquivos.', detalhe: 'Memória flash (não volátil), sem partes móveis. Ligado direto ao PCIe: pode passar de 5000 MB/s.', aula: '10' },
  gpu: { nome: 'Placa de vídeo (GPU)', funcao: 'Gera as imagens enviadas ao monitor e acelera gráficos 3D e IA.', detalhe: 'Tem processador gráfico com milhares de núcleos simples e memória própria (8 GB). Recebe energia extra pelo cabo PCIe de 8 pinos.', aula: '11' },
  fonte: { nome: 'Fonte de alimentação (ATX)', funcao: 'Converte a corrente alternada da tomada em corrente contínua (+12 V, +5 V, +3,3 V).', detalhe: '650 W com selo 80 PLUS Bronze: desperdiça menos energia em calor. Nunca abra uma fonte: os capacitores guardam carga perigosa.', aula: '07' },
  hd: { nome: 'HD (disco rígido)', funcao: 'Armazenamento de grande capacidade e baixo custo por GB.', detalhe: 'Guarda os bits como regiões magnetizadas em discos que giram a 7200 RPM. É bem mais lento que um SSD.', curiosidade: 'O IBM 350 (1956), primeiro disco rígido, guardava cerca de 3,75 MB e era do tamanho de dois armários.', aula: '10' },
  ssdSata: { nome: 'SSD SATA 2,5"', funcao: 'Armazenamento flash ligado pela interface SATA.', detalhe: 'Bem mais rápido que o HD, mas limitado a cerca de 550 MB/s pelo SATA.', aula: '10' },
  fan: { nome: 'Ventoinha do gabinete', funcao: 'Movimenta o ar: a frente puxa ar frio, a traseira expulsa o ar quente.', detalhe: 'Fluxo de ar organizado (frente → trás e para cima) mantém todas as peças frias.', aula: '13' },
  caboATX: { nome: 'Cabo ATX de 24 pinos', funcao: 'Leva a energia principal da fonte para a placa-mãe.', aula: '14' },
  caboEPS: { nome: 'Cabo EPS 8 pinos (CPU)', funcao: 'Leva energia da fonte para o processador.', detalhe: 'Parece o cabo PCIe, mas não é igual: não force!', aula: '14' },
  caboPCIe: { nome: 'Cabo PCIe 8 pinos (6+2)', funcao: 'Energia extra para a placa de vídeo.', aula: '14' },
  caboSATA: { nome: 'Cabos SATA (dados e energia)', funcao: 'O cabo vermelho leva dados até a placa-mãe; o preto, largo, traz energia da fonte.', aula: '14' },
  caboFPanel: { nome: 'Fios do painel frontal', funcao: 'Ligam botão power, reset e LEDs ao conector F_PANEL.', aula: '14' },
  caboCPUFan: { nome: 'Cabo da ventoinha do cooler', funcao: 'Liga a ventoinha do cooler ao conector CPU_FAN.', aula: '13' },
  monitor: { nome: 'Monitor', funcao: 'Dispositivo de saída: mostra as imagens geradas pela placa de vídeo.', detalhe: 'Tela Full HD: cerca de 2 milhões de pixels, cada um com 24 bits de cor (8 vermelho, 8 verde, 8 azul).', aula: '11' },
  webcam: { nome: 'Webcam', funcao: 'Dispositivo de entrada: captura imagem e som.', detalhe: 'Cubra a câmera quando não estiver usando.', aula: '06' },
  teclado: { nome: 'Teclado ABNT2', funcao: 'Dispositivo de entrada: cada tecla vira um código binário.', detalhe: 'A letra A, por exemplo, é 01000001 na tabela ASCII. O padrão brasileiro tem a tecla Ç.', aula: '11' },
  mouse: { nome: 'Mouse óptico', funcao: 'Dispositivo de entrada: um sensor óptico mede o movimento.', aula: '11' },
  caixasSom: { nome: 'Caixas de som', funcao: 'Dispositivo de saída: transformam sinais elétricos em som.', aula: '11' }
};

window.AULAS3D = [
  { n: '01', t: 'Apresentação e representação da informação', dica: 'Comece pelo tour e termine com a caça aos bits em equipes no projetor.', missoes: [
    { tipo: 'tour', icone: '🧭', titulo: 'Onde os bits moram', resumo: 'Siga um dado do teclado até a tela.', intro: 'Tudo no computador é bit: 0 ou 1. Mas cada peça guarda e transporta bits de um jeito diferente.', passos: [
      { vista: 'geral', titulo: 'Tudo é 0 ou 1', texto: 'Um bit é a menor unidade de informação: 0 ou 1, desligado ou ligado. 8 bits formam 1 byte. Vamos seguir os bits pelo computador.' },
      { foco: 'teclado', texto: 'Quando você aperta uma tecla, o teclado envia um código binário. A letra A, por exemplo, é 01000001 (65 em decimal) na tabela ASCII.', fluxo: [['teclado', 'cpu', '#58a6ff']] },
      { foco: 'cpu', direcao: 'frente', texto: 'O processador recebe os bits e os processa em registradores de 64 bits, fazendo bilhões de operações por segundo.' },
      { foco: 'ram1', direcao: 'frente', texto: 'Na memória RAM, cada bit é uma carga elétrica minúscula. Por isso ela é volátil: se faltar energia, tudo se apaga.', pergunta: '16 GB de RAM são quantos bits?' },
      { foco: 'm2', direcao: 'frente', texto: 'No SSD, os bits ficam como elétrons presos em células de memória flash. Não precisam de energia para continuar guardados.' },
      { foco: 'hd', direcao: 'frente', texto: 'No HD, cada bit é uma pequena região magnetizada em um disco que gira 7200 vezes por minuto.' },
      { foco: 'portRJ45', direcao: 'traseira', texto: 'Na rede, os bits viajam como pulsos elétricos pelo cabo. Uma placa Gigabit transmite 1 bilhão de bits por segundo.' },
      { foco: 'monitor', texto: 'No monitor, os bits viram cores: cada pixel usa 24 bits (8 para vermelho, 8 para verde e 8 para azul), o que dá cerca de 16,7 milhões de cores.', tela: ['01000001 = A', '', 'Pixel: R 11111111  G 10001100  B 00000000'], telaEstilo: 'titulo' }
    ] },
    { tipo: 'encontre', icone: '🔎', titulo: 'Caça aos bits', resumo: '5 perguntas: clique na peça certa.', perguntas: [
      { p: 'Onde os bits continuam guardados mesmo com o PC desligado?', r: ['m2', 'hd', 'ssdSata', 'pendrive'], exp: 'SSD, HD e pendrive são memórias não voláteis.' },
      { p: 'Qual peça perde todos os bits quando falta energia?', r: ['ram'], exp: 'A RAM é volátil: guarda os bits como cargas elétricas que somem sem energia.' },
      { p: 'Onde os bits viram cores?', r: ['monitor'], exp: 'Cada pixel do monitor recebe 24 bits de cor.' },
      { p: 'Por onde entram os bits quando você digita seu nome?', r: ['teclado'], exp: 'O teclado é dispositivo de entrada.' },
      { p: 'Qual peça processa os bits, fazendo contas e comparações?', r: ['cpu'], exp: 'A CPU, com sua ULA (unidade lógica e aritmética).' }
    ] }
  ] },
  { n: '02-03', t: 'História e evolução dos computadores', dica: 'Use o tour como "museu": peça para a turma comparar cada peça com a sua antepassada.', missoes: [
    { tipo: 'tour', icone: '🏛️', titulo: 'O museu dentro do PC', resumo: 'Cada peça e sua história.', passos: [
      { foco: 'cpu', direcao: 'frente', titulo: 'Das válvulas aos bilhões de transistores', texto: 'O ENIAC (1946) tinha cerca de 17 mil válvulas, pesava cerca de 27 toneladas e ocupava uma sala inteira. Hoje um processador tem bilhões de transistores em poucos centímetros: válvula → transistor → circuito integrado → microprocessador.' },
      { foco: 'cooler', direcao: 'frente', titulo: 'O calor sempre foi um problema', texto: 'O ENIAC consumia cerca de 150 kW e esquentava muito. Este processador gasta cerca de 65 W, e mesmo assim precisa de um cooler.' },
      { foco: 'ram1', direcao: 'frente', titulo: 'Memória', texto: 'Nos anos 1950 a 1970 usava-se memória de núcleos magnéticos, tecida à mão. Depois vieram os chips de memória DRAM, como os deste pente de 16 GB.' },
      { foco: 'hd', direcao: 'frente', titulo: 'O disco rígido', texto: 'O IBM 350 (1956) guardava cerca de 3,75 MB e era do tamanho de dois armários. Este HD guarda 2 TB em 15 cm.' },
      { foco: 'm2', direcao: 'frente', titulo: 'O SSD', texto: 'Sem partes móveis, o SSD se popularizou nos anos 2010 e tornou os computadores muito mais rápidos para ligar e abrir programas.' },
      { foco: 'pendrive', titulo: 'Do disquete ao pendrive', texto: 'O disquete de 3,5" guardava 1,44 MB. Um pendrive de 64 GB guarda o mesmo que cerca de 44 mil disquetes.' },
      { foco: 'gpu', direcao: 'frente', titulo: 'A placa de vídeo', texto: 'As primeiras placas de vídeo só mostravam texto. As GPUs atuais desenham mundos 3D e são a base para treinar inteligências artificiais.' }
    ] },
    { tipo: 'encontre', icone: '🔎', titulo: 'Herdeiros da história', resumo: 'Qual peça descende de qual invenção?', perguntas: [
      { p: 'Qual peça é a herdeira direta das válvulas e dos transistores?', r: ['cpu'], exp: 'O microprocessador reúne bilhões de transistores em um só chip.' },
      { p: 'Qual peça substituiu os disquetes no dia a dia?', r: ['pendrive'], exp: 'Pendrives (e a nuvem) aposentaram os disquetes.' },
      { p: 'Qual peça é "neta" do IBM 350 RAMAC, de 1956?', r: ['hd'], exp: 'O HD ainda usa discos magnéticos giratórios, como o IBM 350.' },
      { p: 'Clique em um armazenamento SEM partes móveis.', r: ['m2', 'ssdSata', 'pendrive'], exp: 'SSDs e pendrives usam memória flash.' }
    ] }
  ] },
  { n: '04', t: 'Tipos de computadores', missoes: [
    { tipo: 'tour', icone: '🧭', titulo: 'Os mesmos blocos em todo computador', resumo: 'Do celular ao supercomputador.', passos: [
      { vista: 'geral', titulo: 'Blocos universais', texto: 'Computador pessoal, servidor, supercomputador, celular ou o computador embarcado de uma geladeira: todos têm processador, memória, armazenamento e entrada e saída. O que muda é o tamanho e a quantidade.' },
      { foco: 'cpu', direcao: 'frente', texto: 'No celular, CPU, GPU e controladores ficam juntos em um único chip (SoC). Servidores usam processadores com dezenas de núcleos. Embarcados usam microcontroladores, como o do Arduino.' },
      { foco: 'ram1', direcao: 'frente', texto: 'Servidores usam memória ECC, que corrige erros. Em celulares e notebooks finos a memória vem soldada na placa.' },
      { foco: 'm2', direcao: 'frente', texto: 'Na nuvem, os dados ficam em servidores com dezenas de SSDs, com cópias para não perder nada se um disco falhar.' },
      { foco: 'gpu', direcao: 'frente', texto: 'Os supercomputadores mais rápidos do TOP500 usam milhares de GPUs trabalhando em paralelo.' },
      { foco: 'fonte', direcao: 'frente', texto: 'Servidores costumam ter duas fontes (redundância): se uma queimar, a outra mantém tudo funcionando.' },
      { foco: 'gabinete', titulo: 'O formato muda', texto: 'Servidores ficam em racks (gabinetes baixos empilhados), notebooks integram tudo em uma carcaça fina, e o computador embarcado fica escondido dentro de outro aparelho.' }
    ] },
    { tipo: 'encontre', icone: '🔎', titulo: 'Qual peça manda nesse tipo?', resumo: '3 perguntas.', perguntas: [
      { p: 'Que peça um servidor costuma ter em dobro para não parar se uma queimar?', r: ['fonte'], exp: 'Fontes redundantes são comuns em servidores.' },
      { p: 'Supercomputadores usam milhares desta peça para fazer cálculos em paralelo.', r: ['gpu'], exp: 'GPUs têm milhares de núcleos simples.' },
      { p: 'No celular, esta peça fica dentro de um único chip junto com a GPU (SoC). Qual é?', r: ['cpu'], exp: 'SoC = System on a Chip.' }
    ] }
  ] },
  { n: '05', t: 'Software e sistemas operacionais', dica: 'Projete o tour e peça para a turma narrar cada etapa do boot antes de clicar em Próximo.', missoes: [
    { tipo: 'tour', icone: '⚡', titulo: 'Do botão ao sistema operacional', resumo: 'A sequência de boot animada.', passos: [
      { foco: 'botaoPower', titulo: '1. Botão power', texto: 'O botão do gabinete não liga a energia: ele envia um sinal à placa-mãe pelos fios do painel frontal (F_PANEL).', fluxo: [['botaoPower', 'conFPANEL', '#e3b341']], tela: ['(tela apagada)'], telaEstilo: 'titulo' },
      { foco: 'fonte', direcao: 'frente', titulo: '2. A fonte liga', texto: 'A placa-mãe pede para a fonte ligar. A fonte envia +12 V, +5 V e +3,3 V e, quando as tensões ficam estáveis, manda o sinal Power Good.', fluxo: [['fonte', 'conATX24', '#f0883e'], ['fonte', 'conEPS', '#f0883e']] },
      { foco: 'chipUEFI', direcao: 'frente', titulo: '3. Firmware UEFI', texto: 'O processador começa a executar o firmware UEFI gravado neste chip da placa-mãe. É o primeiro software a rodar.', fluxo: [['chipUEFI', 'cpu', '#a371f7']], tela: ['MONTAPC UEFI v2.1', 'Pressione DEL para configurar'], telaEstilo: 'titulo' },
      { foco: 'cpu', destaque: ['ram1', 'ram2', 'gpu'], direcao: 'frente', titulo: '4. POST', texto: 'POST (Power-On Self-Test): o UEFI testa processador, memória e vídeo. Se algo falhar, ele avisa com bipes ou com os LEDs de diagnóstico.', tela: ['POST', 'CPU ........ OK', 'Memória 32 GB OK', 'Vídeo ...... OK'] },
      { foco: 'm2', direcao: 'frente', titulo: '5. Dispositivo de boot', texto: 'Seguindo a ordem de boot, o UEFI encontra no SSD o carregador do sistema (bootloader).', fluxo: [['m2', 'cpu', '#3fb950']], tela: ['Iniciando a partir de: SSD NVMe 1 TB…'], telaEstilo: 'titulo' },
      { foco: 'ram1', direcao: 'frente', titulo: '6. Kernel na RAM', texto: 'O carregador copia o núcleo (kernel) do sistema operacional do SSD para a memória RAM, onde o processador consegue executá-lo rapidamente.', fluxo: [['m2', 'ram1', '#3fb950'], ['ram1', 'cpu', '#58a6ff']] },
      { foco: 'monitor', titulo: '7. O SO assume', texto: 'O sistema operacional carrega os drivers, gerencia memória, processos e dispositivos, e mostra a tela de login. Agora os aplicativos podem rodar.', tela: ['Bem-vindo', '', 'Usuário: aluno', 'Senha: ••••••'], telaEstilo: 'titulo' }
    ] },
    { tipo: 'encontre', icone: '🔎', titulo: 'Quem faz o quê no boot?', resumo: '4 perguntas.', perguntas: [
      { p: 'Onde fica gravado o firmware UEFI?', r: ['chipUEFI'], exp: 'Num chip de memória flash na placa-mãe.' },
      { p: 'De onde o sistema operacional é carregado?', r: ['m2'], exp: 'Do SSD (dispositivo de boot).' },
      { p: 'Para onde o sistema operacional é copiado para ser executado?', r: ['ram'], exp: 'Para a memória RAM.' },
      { p: 'Qual peça executa as instruções do SO e dos aplicativos?', r: ['cpu'], exp: 'O processador.' }
    ] }
  ] },
  { n: '06', t: 'Segurança e códigos maliciosos', missoes: [
    { tipo: 'tour', icone: '🛡️', titulo: 'Pontos de ataque e de proteção', resumo: 'Onde mora o perigo no hardware.', passos: [
      { foco: 'pendrive', titulo: 'Pendrive desconhecido', texto: 'Um pendrive achado pode trazer malware, ou até ser um dispositivo que finge ser teclado e digita comandos sozinho. Nunca conecte pendrive de origem desconhecida.' },
      { foco: 'portRJ45', direcao: 'traseira', titulo: 'Internet', texto: 'A maior parte dos ataques chega pela rede: mantenha o sistema atualizado, use firewall e desconfie de links e anexos.' },
      { foco: 'chipUEFI', direcao: 'frente', titulo: 'UEFI, Secure Boot e TPM', texto: 'A Inicialização Segura (Secure Boot) só deixa iniciar sistemas assinados, bloqueando malwares que tentam rodar antes do SO. O TPM 2.0 guarda as chaves de criptografia. Uma senha no UEFI impede mudanças não autorizadas.' },
      { foco: 'm2', direcao: 'frente', titulo: 'Criptografia de disco', texto: 'Com o disco criptografado (BitLocker no Windows, LUKS no Linux), um ladrão que levar o PC não consegue ler seus arquivos.' },
      { foco: 'hd', direcao: 'frente', titulo: 'Backup contra ransomware', texto: 'O ransomware sequestra seus arquivos. A defesa é o backup 3-2-1, com uma cópia desconectada do computador.' },
      { foco: 'webcam', titulo: 'Webcam', texto: 'Malwares espiões podem ativar a câmera e o microfone. Cubra a câmera quando não estiver usando.' },
      { foco: 'teclado', titulo: 'Keylogger', texto: 'Keylogger é um programa (ou aparelho escondido no cabo) que registra tudo o que você digita, inclusive senhas. A verificação em duas etapas protege mesmo se a senha vazar.' }
    ] },
    { tipo: 'encontre', icone: '🔎', titulo: 'Caça às brechas', resumo: '5 perguntas.', perguntas: [
      { p: 'Por onde entraria um malware vindo de um pendrive achado no chão?', r: ['usbFrontal', 'portUSB', 'pendrive', 'portUSBC'], exp: 'Pelas portas USB. Nunca conecte pendrives desconhecidos.' },
      { p: 'Qual dispositivo um spyware poderia ativar para te filmar?', r: ['webcam'], exp: 'Cubra a câmera quando não estiver usando.' },
      { p: 'Onde ficam as configurações de Secure Boot e TPM?', r: ['chipUEFI'], exp: 'No firmware UEFI da placa-mãe.' },
      { p: 'Onde um keylogger de hardware seria escondido?', r: ['teclado', 'portUSB', 'usbFrontal'], exp: 'Entre o cabo do teclado e a porta USB.' },
      { p: 'Qual disco deste PC seria bom para guardar o backup contra ransomware?', r: ['hd', 'ssdSata'], exp: 'Um disco separado do sistema, idealmente desconectado depois da cópia (ou um disco externo).' }
    ] }
  ] },
  { n: '07', t: 'Componentes de um computador', dica: 'Mostre o tour com a explosão ligada e depois faça o desafio em equipes.', missoes: [
    { tipo: 'tour', icone: '🧩', titulo: 'Conheça os componentes', resumo: '9 peças essenciais.', passos: [
      { foco: 'placa', explodir: 0.5, direcao: 'frente', texto: 'A placa-mãe é onde tudo se conecta: processador, memória, placas e cabos.' },
      { foco: 'cpu', direcao: 'frente', texto: 'O processador é o "cérebro": executa as instruções dos programas.' },
      { foco: 'cooler', direcao: 'frente', texto: 'O cooler tira o calor do processador. Sem ele, o processador desliga em segundos.' },
      { foco: 'ram1', destaque: ['ram2'], direcao: 'frente', texto: 'A memória RAM guarda os programas que estão abertos agora. É rápida, mas volátil.' },
      { foco: 'm2', direcao: 'frente', texto: 'O SSD guarda o sistema e os arquivos de forma permanente.' },
      { foco: 'gpu', direcao: 'frente', texto: 'A placa de vídeo gera as imagens que vão para o monitor.' },
      { foco: 'fonte', direcao: 'frente', texto: 'A fonte transforma a energia da tomada nas tensões que as peças usam.' },
      { foco: 'hd', direcao: 'frente', texto: 'O HD guarda muitos dados por um custo baixo, mas é mais lento que o SSD.' },
      { foco: 'gabinete', explodir: 0, texto: 'O gabinete protege tudo e organiza o fluxo de ar com as ventoinhas.' }
    ] },
    { tipo: 'encontre', icone: '🔎', titulo: 'Encontre o componente', resumo: '10 perguntas para jogar em equipes.', perguntas: [
      { p: 'Clique no processador.', r: ['cpu'], exp: 'Ele fica embaixo do cooler. Use Explodir ou clique no cooler e depois aproxime.' },
      { p: 'Clique em um pente de memória RAM.', r: ['ram'] },
      { p: 'Clique na placa-mãe.', r: ['placa'] },
      { p: 'Clique na fonte de alimentação.', r: ['fonte'] },
      { p: 'Clique na placa de vídeo.', r: ['gpu'] },
      { p: 'Clique no SSD M.2 NVMe.', r: ['m2'] },
      { p: 'Clique no HD.', r: ['hd'] },
      { p: 'Clique no cooler do processador.', r: ['cooler'] },
      { p: 'Clique em uma ventoinha do gabinete.', r: ['fan'] },
      { p: 'Clique na bateria da placa-mãe.', r: ['bateria'], exp: 'A bateria CR2032 mantém o relógio e as configurações do UEFI.' }
    ] }
  ] },
  { n: '08', t: 'AOC – introdução (von Neumann)', dica: 'Use as camadas coloridas para explicar a arquitetura e depois peça para a turma identificar cada bloco.', missoes: [
    { tipo: 'camadas', icone: '🏛️', titulo: 'Von Neumann em 3D', resumo: 'Os blocos da arquitetura com os dados circulando.', intro: 'Clique em cada bloco para destacá-lo. As bolinhas mostram os dados viajando pelos barramentos.',
      textoGeral: 'Na arquitetura de von Neumann, o processador busca instruções e dados na mesma memória principal, pelos barramentos, e conversa com o mundo pelos dispositivos de entrada e saída.',
      grupos: [
        { nome: 'Processador (UCP)', cor: '#f85149', pecas: ['cpu'], texto: 'A Unidade Central de Processamento tem a unidade de controle (comanda tudo), a ULA (faz contas e comparações) e os registradores (memória mínima e rapidíssima).', fluxos: [['cpu', 'ram1', '#58a6ff']] },
        { nome: 'Memória principal', cor: '#58a6ff', pecas: ['ram'], texto: 'Guarda as instruções E os dados dos programas em execução. Essa é a grande ideia de von Neumann: programa armazenado na memória.', fluxos: [['ram1', 'cpu', '#58a6ff']] },
        { nome: 'Armazenamento', cor: '#a371f7', pecas: ['m2', 'hd', 'ssdSata'], texto: 'Memória secundária: guarda tudo de forma permanente. Os programas são copiados daqui para a RAM antes de rodar.', fluxos: [['m2', 'ram1', '#a371f7']] },
        { nome: 'Entrada e saída', cor: '#3fb950', pecas: ['teclado', 'mouse', 'webcam', 'monitor', 'caixasSom', 'gpu', 'pendrive', 'ioShield'], texto: 'Por onde os dados entram (teclado, mouse, webcam) e saem (monitor, caixas de som). A placa de vídeo é um controlador de saída.', fluxos: [['teclado', 'cpu', '#3fb950'], ['cpu', 'gpu', '#3fb950'], ['gpu', 'monitor', '#3fb950']] },
        { nome: 'Barramentos', cor: '#e3b341', pecas: ['slotPCIe', 'dimm', 'slotM2', 'chipset', 'conSATA'], texto: 'Os "caminhos" de dados, endereços e controle: slots de memória, PCIe, M.2, SATA e o chipset, que interliga tudo.', fluxos: [['cpu', 'chipset', '#e3b341'], ['chipset', 'hd', '#e3b341']] }
      ],
      fluxos: [['cpu', 'ram1', '#58a6ff'], ['m2', 'ram1', '#a371f7'], ['teclado', 'cpu', '#3fb950'], ['cpu', 'gpu', '#3fb950'], ['gpu', 'monitor', '#3fb950']] },
    { tipo: 'encontre', icone: '🔎', titulo: 'Identifique os blocos', resumo: '5 perguntas.', perguntas: [
      { p: 'Clique na Unidade Central de Processamento.', r: ['cpu'] },
      { p: 'Clique na memória principal.', r: ['ram'], exp: 'A memória principal é a RAM.' },
      { p: 'Clique em um dispositivo de entrada.', r: ['teclado', 'mouse', 'webcam'] },
      { p: 'Clique em um dispositivo de saída.', r: ['monitor', 'caixasSom'] },
      { p: 'Por onde os dados viajam entre as peças? Clique em um barramento ou slot.', r: ['slotPCIe', 'dimm', 'slotM2', 'chipset', 'conSATA', 'slotPCIe1'], exp: 'Slots e o chipset fazem parte dos barramentos.' }
    ] }
  ] },
  { n: '09', t: 'AOC – processadores', dica: 'Abra a CPU com a turma e pergunte o que cada bloco do chip faz.', missoes: [
    { tipo: 'tour', icone: '🔬', titulo: 'A CPU por dentro', resumo: 'Tampa metálica aberta e chip à mostra.', setup: { semCooler: true }, passos: [
      { foco: 'cpu', direcao: 'frente', zoom: 0.8, titulo: 'O encapsulamento', texto: 'Por fora vemos a tampa metálica (IHS), que espalha o calor, e a base verde cheia de contatos dourados que encostam no soquete.' },
      { foco: 'cpu', direcao: 'frente', zoom: 0.55, abrirCPU: true, titulo: 'O chip (die)', texto: 'Debaixo da tampa está o chip de silício, com bilhões de transistores. Cada bloco tem uma função.' },
      { foco: 'cpu', direcao: 'frente', zoom: 0.45, titulo: 'Núcleos', texto: 'Cada núcleo é uma CPU completa: unidade de controle, ULA e registradores. Com 6 núcleos, o processador executa 6 sequências de instruções ao mesmo tempo.' },
      { foco: 'cpu', direcao: 'frente', zoom: 0.45, titulo: 'Memória cache', texto: 'A cache L3 é compartilhada pelos núcleos e evita buscar dados na RAM, que é bem mais lenta. Cada núcleo ainda tem caches L1 e L2 próprias, menores e mais rápidas.' },
      { foco: 'cpu', direcao: 'frente', zoom: 0.9, titulo: 'Controlador de memória', texto: 'Hoje o controlador de memória fica dentro da CPU e conversa direto com a RAM.', fluxo: [['cpu', 'ram1', '#58a6ff']] },
      { foco: 'cpu', direcao: 'frente', zoom: 1.3, titulo: 'Vídeo integrado e PCIe', texto: 'Muitos processadores têm vídeo integrado (saídas HDMI e DisplayPort da placa-mãe) e as vias PCIe para placa de vídeo e SSD.', fluxo: [['cpu', 'gpu', '#3fb950'], ['cpu', 'm2', '#a371f7']] },
      { foco: 'cpu', direcao: 'frente', zoom: 1.4, abrirCPU: false, titulo: 'Clock', texto: '4,6 GHz = 4,6 bilhões de ciclos por segundo. A cada ciclo, o processador avança no ciclo de instrução: busca → decodifica → executa.', mostrar: ['cooler'] }
    ] },
    { tipo: 'encontre', icone: '🔎', titulo: 'Desafio da CPU', resumo: '4 perguntas.', perguntas: [
      { p: 'Qual peça contém a ULA e a unidade de controle?', r: ['cpu'] },
      { p: 'Para onde vai o calor gerado pelo processador?', r: ['cooler'] },
      { p: 'O controlador de memória da CPU conversa diretamente com qual peça?', r: ['ram'] },
      { p: 'Qual peça tira da CPU o trabalho pesado com gráficos 3D?', r: ['gpu'] }
    ] }
  ] },
  { n: '10', t: 'AOC – memórias', dica: 'Faça a corrida da memória primeiro de forma desplugada e depois mostre a animação.', missoes: [
    { tipo: 'hierarquia', icone: '🏁', titulo: 'Corrida da hierarquia de memória', resumo: 'Quanto tempo o processador espera por um dado?', intro: 'Clique em cada nível: a bolinha sai do processador, busca o dado e volta. Os tempos reais são minúsculos, então usamos a escala “se 1 nanossegundo fosse 1 segundo”.',
      niveis: [
        { nome: 'Registradores', alvo: 'cpu', ns: 0.3, real: '≈ 0,3 ns', humano: '0,3 segundo', cor: '#f85149', anim: 0.6, raio: 1.2, texto: 'Dentro do núcleo. Poucos bytes, mas o acesso é praticamente instantâneo.' },
        { nome: 'Cache L1', alvo: 'cpu', ns: 1, real: '≈ 1 ns', humano: '1 segundo', cor: '#f0883e', anim: 0.8, raio: 2, texto: 'Dezenas de KB por núcleo, feita de SRAM.' },
        { nome: 'Cache L3', alvo: 'cpu', ns: 15, real: '≈ 15 ns', humano: '15 segundos', cor: '#e3b341', anim: 1.2, raio: 3, texto: 'Alguns MB, compartilhada entre os núcleos.' },
        { nome: 'Memória RAM', alvo: 'ram1', ns: 100, real: '≈ 100 ns', humano: '1 min 40 s', cor: '#3fb950', anim: 1.8, texto: 'Gigabytes de DRAM. Volátil. Fora do processador, ligada pelo barramento de memória.' },
        { nome: 'SSD NVMe', alvo: 'm2', ns: 100000, real: '≈ 100 µs', humano: '≈ 1 dia e 4 horas', cor: '#58a6ff', anim: 3.2, texto: 'Memória flash não volátil. Rápido para um disco, mas milhares de vezes mais lento que a RAM.' },
        { nome: 'HD', alvo: 'hd', ns: 10000000, real: '≈ 10 ms', humano: '≈ 4 meses', cor: '#a371f7', anim: 6, texto: 'Discos magnéticos giratórios: a cabeça precisa se mover até o lugar certo. Enorme e barato, porém lentíssimo.' }
      ] },
    { tipo: 'encontre', icone: '🔎', titulo: 'Volátil, rápida ou barata?', resumo: '5 perguntas.', perguntas: [
      { p: 'Clique na memória volátil.', r: ['ram'], exp: 'A RAM perde os dados sem energia.' },
      { p: 'Clique no armazenamento não volátil MAIS rápido deste PC.', r: ['m2'], exp: 'O SSD NVMe, ligado direto ao PCIe.' },
      { p: 'Clique no armazenamento com o menor custo por gigabyte.', r: ['hd'], exp: 'O HD ainda é o mais barato por GB.' },
      { p: 'Onde ficam as memórias cache?', r: ['cpu'], exp: 'Dentro do processador.' },
      { p: 'Clique em um slot de memória vazio.', r: ['dimmA1', 'dimmB1'], exp: 'Com 2 pentes usamos A2 e B2; A1 e B1 ficam livres para expansão.' }
    ] }
  ] },
  { n: '11', t: 'AOC – entrada e saída', dica: 'O tour mostra a traseira do PC: peça para os alunos dizerem se cada porta é entrada, saída ou as duas.', missoes: [
    { tipo: 'tour', icone: '🔌', titulo: 'As portas traseiras', resumo: 'USB, vídeo, rede e áudio.', passos: [
      { vista: 'traseira', titulo: 'Atrás do PC', texto: 'Quase toda a comunicação com o mundo passa por estas portas. Vamos ver uma por uma.' },
      { foco: 'portUSB', direcao: 'traseira', texto: 'USB: barramento serial universal. Teclado, mouse, pendrive, impressora… As azuis costumam ser USB 3.x.' },
      { foco: 'portHDMI', destaque: ['portDP'], direcao: 'traseira', texto: 'HDMI e DisplayPort da placa-mãe: saídas do vídeo integrado do processador. Com placa de vídeo instalada, o monitor deve ser ligado nela!' },
      { foco: 'gpu', direcao: 'traseira', texto: 'As saídas de vídeo da placa de vídeo ficam mais embaixo, no suporte de metal da placa.' },
      { foco: 'portRJ45', direcao: 'traseira', texto: 'Rede RJ-45: envia e recebe dados. É entrada E saída.' },
      { foco: 'portAudio', direcao: 'traseira', texto: 'Áudio: verde = saída (fones e caixas), rosa = microfone (entrada), azul = entrada de linha.' },
      { foco: 'portUSBC', direcao: 'traseira', texto: 'USB-C: conector reversível que pode levar dados, vídeo e energia.' }
    ] },
    { tipo: 'encontre', icone: '🔎', titulo: 'Entrada, saída ou as duas?', resumo: '6 perguntas.', perguntas: [
      { p: 'Clique em um dispositivo SOMENTE de entrada.', r: ['teclado', 'mouse', 'webcam'] },
      { p: 'Clique em um dispositivo SOMENTE de saída.', r: ['monitor', 'caixasSom'] },
      { p: 'Clique em um dispositivo de entrada E saída.', r: ['pendrive', 'portRJ45', 'm2', 'hd', 'ssdSata'], exp: 'Pendrive, discos e placa de rede leem e gravam (recebem e enviam) dados.' },
      { p: 'Clique em uma saída de vídeo da placa-mãe.', r: ['portHDMI', 'portDP'], vista: 'traseira' },
      { p: 'Clique na porta de rede.', r: ['portRJ45'], vista: 'traseira' },
      { p: 'Onde você ligaria o microfone?', r: ['portAudio'], vista: 'traseira', exp: 'No conector rosa.' }
    ] }
  ] },
  { n: '12', t: 'Placa-mãe e barramentos', dica: 'Nesta aula a placa aparece "pelada", sem processador, memórias e placa de vídeo.', missoes: [
    { tipo: 'tour', icone: '🗺️', titulo: 'Mapa da placa-mãe', resumo: 'Cada slot, conector e chip.', setup: { nua: true, tampa: false }, passos: [
      { foco: 'placa', titulo: 'Placa-mãe ATX', texto: 'Sem as peças, dá para ver tudo o que a placa oferece. Vamos do soquete aos conectores.' },
      { foco: 'soquete', texto: 'Soquete: onde vai o processador. Precisa combinar com o processador (ex.: LGA1700, AM5).' },
      { foco: 'dimmA2', destaque: ['dimmA1', 'dimmB1', 'dimmB2'], texto: 'Quatro slots DDR4 em dois canais (A e B). Com 2 pentes: A2 e B2.' },
      { foco: 'slotPCIe', destaque: ['slotPCIe1'], texto: 'Slots PCI Express: x16 para a placa de vídeo e x1 para placas menores.' },
      { foco: 'slotM2', texto: 'Slot M.2 para SSD NVMe, preso com parafuso.' },
      { foco: 'chipset', texto: 'Chipset: controla USB, SATA, rede e áudio e conversa com o processador.' },
      { foco: 'conATX24', destaque: ['conEPS'], texto: 'Energia: ATX de 24 pinos (placa) e EPS de 8 pinos (processador).' },
      { foco: 'conSATA', texto: 'Portas SATA para HDs e SSDs de 2,5".' },
      { foco: 'conFPANEL', destaque: ['conUSB'], texto: 'F_PANEL (botões e LEDs do gabinete) e USB interno (portas frontais).' },
      { foco: 'bateria', destaque: ['chipUEFI'], texto: 'Bateria CMOS e o chip do firmware UEFI.' }
    ] },
    { tipo: 'encontre', icone: '🔎', titulo: 'Desafio do mapa', resumo: '10 perguntas com a placa sem peças.', setup: { nua: true, tampa: false, vista: 'placa' }, vista: 'placa', perguntas: [
      { p: 'Onde se encaixa o processador?', r: ['soquete'] },
      { p: 'Clique em um slot de memória.', r: ['dimm'] },
      { p: 'Onde vai a placa de vídeo?', r: ['slotPCIe'] },
      { p: 'Onde se instala o SSD NVMe?', r: ['slotM2'] },
      { p: 'Clique no chipset.', r: ['chipset'] },
      { p: 'Onde se liga o cabo principal de 24 pinos da fonte?', r: ['conATX24'] },
      { p: 'Onde se liga o cabo de 8 pinos que alimenta o processador?', r: ['conEPS'] },
      { p: 'Onde se ligam os cabos de dados dos HDs?', r: ['conSATA'] },
      { p: 'Onde se ligam os fios do botão power?', r: ['conFPANEL'] },
      { p: 'Clique na peça que mantém a data e a hora com o PC fora da tomada.', r: ['bateria'] }
    ] }
  ] },
  { n: '13', t: 'Manutenção preventiva e corretiva', dica: 'Projete o laboratório térmico e deixe as equipes decidirem qual ferramenta usar em cada ordem de serviço.', missoes: [
    { tipo: 'termico', icone: '🌡️', titulo: 'Laboratório térmico', resumo: '3 ordens de serviço com câmera térmica.', casos: [
      { titulo: 'OS 1 – “O PC desliga sozinho depois de uns minutos”', sintoma: 'Cliente conta que o PC nunca foi limpo desde a compra, há 3 anos. Ligue a câmera térmica e investigue.', problema: 'poeira', dica: 'Olhe o cooler e a frente do gabinete com atenção. Qual ferramenta remove sujeira?' },
      { titulo: 'OS 2 – “Está limpo, mas continua esquentando”', sintoma: 'O PC já foi limpo, mas a CPU passa de 90 °C. O processador nunca foi removido e a pasta original tem 6 anos.', problema: 'pasta', dica: 'Entre o processador e o cooler existe um material que resseca com os anos.' },
      { titulo: 'OS 3 – Aviso “CPU Fan Error” ao ligar', sintoma: 'Depois de uma limpeza feita por outra pessoa, o PC mostra “CPU Fan Error” e esquenta rapidamente.', problema: 'ventoinha', dica: 'A ventoinha do cooler está girando? Confira os conectores perto do topo da placa-mãe.' }
    ] },
    { tipo: 'tour', icone: '🧹', titulo: 'Roteiro da manutenção preventiva', resumo: 'O que conferir a cada visita.', passos: [
      { foco: 'cooler', direcao: 'frente', titulo: 'Poeira', texto: 'A cada 6 meses (ou menos em locais com pó), limpe o cooler e as ventoinhas com pincel antiestático e soprador, com o PC desligado.' },
      { foco: 'fanFrontal1', destaque: ['fanFrontal2', 'fanTraseira'], titulo: 'Fluxo de ar', texto: 'Ventoinhas da frente puxam ar frio; a traseira expulsa o ar quente. Confira se todas giram.' },
      { foco: 'cpu', direcao: 'frente', titulo: 'Pasta térmica', texto: 'A cada 2 ou 3 anos, ou se a temperatura subir: limpe com álcool isopropílico e aplique pasta nova.' },
      { foco: 'm2', destaque: ['hd'], direcao: 'frente', titulo: 'Saúde dos discos', texto: 'Verifique o SMART (CrystalDiskInfo) e o espaço livre. SMART em alerta: faça backup imediatamente.' },
      { foco: 'bateria', direcao: 'frente', titulo: 'Bateria CMOS', texto: 'Data e hora erradas ao ligar? Troque a bateria CR2032 e descarte a antiga em coleta especial.' },
      { foco: 'caboATX', destaque: ['caboEPS', 'caboPCIe'], titulo: 'Cabos', texto: 'Confira se os cabos estão bem encaixados e organizados, sem bloquear o fluxo de ar.' }
    ] }
  ] },
  { n: '14', t: 'Montagem prática', dica: 'Peça o relatório final impresso ou em PDF como avaliação.', missoes: [
    { tipo: 'montar', icone: '🛠️', titulo: 'Montagem completa em 3D', resumo: 'Da bancada ao POST: parafusos, cabos e erros reais.' }
  ] },
  { n: '15', t: 'Descarte e sustentabilidade', dica: 'Discuta cada destino com a turma antes de clicar.', missoes: [
    { tipo: 'descarte', icone: '♻️', titulo: 'Desmontagem e descarte correto', resumo: 'Desmonte o PC e mande cada peça para o lugar certo.',
      intro: 'Este PC de 2015 da escola vai ser desativado: a fonte queimou, o HD tem setores defeituosos e a placa-mãe apresenta falhas. Desmonte na ordem certa e dê o destino correto a cada peça.',
      pecas: {
        tampa: [1, 'Vidro temperado e metal vão para a reciclagem.', 'Tampa lateral'],
        pendrive: [0, 'Funciona: apague os dados com segurança e reutilize ou doe.'],
        caboCPUFan: [null], caboPCIe: [null], caboATX: [null], caboEPS: [null], caboSATA: [null], caboFPanel: [null],
        gpu: [0, 'A placa de vídeo funciona: pode ser doada ou reaproveitada em outro PC.'],
        cooler: [0, 'Cooler em bom estado: limpe e reaproveite.'],
        cpu: [0, 'O processador funciona: pode ser reaproveitado (guarde em embalagem antiestática).'],
        ram1: [0, 'Memória funcionando: reaproveite ou doe.'],
        ram2: [0, 'Memória funcionando: reaproveite ou doe.'],
        m2: [0, 'SSD funcionando: faça o apagamento seguro (Secure Erase) e reaproveite.'],
        bateria: [2, 'Pilhas e baterias contêm metais e produtos químicos: vão para a coleta especial, nunca para o lixo comum.', 'Bateria CMOS'],
        fanFrontal1: [0, 'Ventoinha funcionando: limpe e reaproveite.'],
        fanFrontal2: [0, 'Ventoinha funcionando: limpe e reaproveite.'],
        fanTraseira: [0, 'Ventoinha funcionando: limpe e reaproveite.'],
        fonte: [1, 'Fonte queimada: entregue para reciclagem por logística reversa. Nunca abra: os capacitores guardam carga perigosa.', 'Fonte (queimada)'],
        hd: [1, 'HD com defeito: destrua fisicamente os discos (seus dados!) e entregue para reciclagem.', 'HD (com defeito)'],
        ssdSata: [0, 'SSD funcionando: apague com segurança e reaproveite.'],
        placa: [1, 'Placa-mãe com defeito: contém ouro, prata, cobre e também chumbo. Vai para reciclagem especializada por logística reversa.', 'Placa-mãe (com defeito)'],
        gabinete: [1, 'Metal e plástico: reciclagem.'],
        monitor: [2, 'Monitores LCD antigos com luz de fundo CCFL contêm mercúrio: vão para a coleta especial de eletrônicos.', 'Monitor LCD antigo (com defeito)']
      } }
  ] },
  { n: '16', t: 'Revisão', dica: 'Divida a turma em equipes: cada equipe responde uma pergunta por vez no projetor.', missoes: [
    { tipo: 'encontre', icone: '⚡', titulo: 'Desafio relâmpago', resumo: '12 perguntas sorteadas de todas as aulas, 20 s cada.', de: 'todas', sortear: 12, tempo: 20 },
    { tipo: 'montar', icone: '🛠️', titulo: 'Montagem contra o relógio', resumo: 'Monte o PC sem erros no menor tempo.' }
  ] }
];
