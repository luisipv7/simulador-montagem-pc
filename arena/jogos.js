/* Arena INF3 – conteúdo dos jogos por aula (edite à vontade) */
'use strict';

const AULAS = [
  { n: '01', t: 'Apresentação e representação da informação', jogos: ['bin', 'diag'] },
  { n: '02-03', t: 'História e evolução dos computadores', jogos: ['linha1', 'linha2', 'geracoes'] },
  { n: '04', t: 'Tipos de computadores', jogos: ['tipos'] },
  { n: '05', t: 'Software e sistemas operacionais', jogos: ['softwares'] },
  { n: '06', t: 'Segurança e códigos maliciosos', jogos: ['golpe', 'malware'] },
  { n: '07', t: 'Componentes de um computador', jogos: ['componentes'] },
  { n: '08', t: 'AOC – introdução + Arduino', jogos: ['arqorg', 'arduinoPecas'] },
  { n: '09', t: 'AOC – processadores', jogos: ['ciclo', 'cpuQuiz'] },
  { n: '10', t: 'AOC – memórias', jogos: ['hierarquia', 'volatil'] },
  { n: '11', t: 'AOC – entrada e saída + Arduino', jogos: ['es', 'arduinoCodigo'] },
  { n: '12', t: 'Placa-mãe e barramentos', jogos: ['legado', 'conectores'] },
  { n: '13', t: 'Manutenção preventiva e corretiva', jogos: ['prevcorr', 'detetive', 'montapc-diag'] },
  { n: '14', t: 'Montagem prática', jogos: ['sequencia', 'montapc'] },
  { n: '15', t: 'Descarte e sustentabilidade', jogos: ['descarte'] },
  { n: '16', t: 'Revisão', jogos: ['show'] }
];

const JOGOS = {
  /* ---------- Aula 01 ---------- */
  bin: { tipo: 'binario', titulo: 'Cartões binários', icone: '🃏',
    instr: 'Vire os cartões (clique) até a soma dos pontos dar o número pedido. Cada cartão vale o dobro do cartão à direita: é assim que o computador escreve números com bits 0 e 1.' },
  diag: { tipo: 'quiz', titulo: 'Diagnóstico: o que você já sabe?', icone: '🧭', tempo: 25,
    instr: 'Sem pressão: o objetivo é descobrir o que a turma já sabe. Responda o que achar mais certo.',
    q: [
      ['Qual destas peças é o “cérebro” que executa as instruções?', ['Processador (CPU)', 'Memória RAM', 'Fonte', 'Monitor'], 0, 'O processador busca, decodifica e executa as instruções dos programas.'],
      ['Quantos bits formam 1 byte?', ['4', '8', '10', '16'], 1, '1 byte = 8 bits. Com 8 bits é possível representar 256 valores (0 a 255).'],
      ['O que acontece com o conteúdo da memória RAM quando o PC é desligado?', ['Fica guardado', 'É apagado', 'Vai para a nuvem', 'Vai para o processador'], 1, 'A RAM é volátil: precisa de energia para manter os dados.'],
      ['Qual destes é um sistema operacional?', ['Google Chrome', 'Linux', 'Word', 'WhatsApp'], 1, 'Linux (assim como Windows, macOS, Android e iOS) gerencia o hardware e roda os aplicativos.'],
      ['Teclado e mouse são dispositivos de…', ['saída', 'entrada', 'armazenamento', 'processamento'], 1, 'Eles enviam informações PARA o computador: são dispositivos de entrada.'],
      ['Qual armazenamento é mais rápido?', ['HD (disco rígido)', 'SSD NVMe', 'DVD', 'Disquete'], 1, 'O SSD NVMe usa memória flash e o barramento PCI Express: é dezenas de vezes mais rápido que um HD.'],
      ['Hardware é…', ['a parte física do computador', 'os programas', 'a internet', 'o sistema operacional'], 0, 'Hardware é a parte física; software é a parte lógica (programas).'],
      ['Qual unidade é maior?', ['1 MB', '1 KB', '1 GB', '1 TB'], 3, 'KB < MB < GB < TB. Cada degrau é cerca de 1000 vezes maior.']
    ] },

  /* ---------- Aulas 02-03 ---------- */
  linha1: { tipo: 'ordenar', titulo: 'Linha do tempo I – das pedras às válvulas', icone: '⏳',
    instr: 'Coloque as invenções na ordem em que surgiram (a mais antiga em cima).', topo: 'Mais antiga', base: 'Mais recente',
    itens: [['Ábaco', 'c. 2500 a.C.'], ['Pascalina, de Blaise Pascal', '1642'], ['Tear programável de Jacquard (cartões perfurados)', '1801'], ['Máquina Analítica de Babbage e programas de Ada Lovelace', '1837–1843'],
      ['Máquina de tabulação de Hollerith (censo dos EUA)', '1890'], ['Harvard Mark I (relés)', '1944'], ['ENIAC (18 mil válvulas)', '1946']] },
  linha2: { tipo: 'ordenar', titulo: 'Linha do tempo II – do transistor à IA', icone: '⌛',
    instr: 'Coloque os marcos na ordem em que aconteceram (o mais antigo em cima).', topo: 'Mais antigo', base: 'Mais recente',
    itens: [['Invenção do transistor', '1947'], ['Circuito integrado', '1958'], ['Primeiro microprocessador (Intel 4004)', '1971'], ['IBM PC, o computador pessoal padrão', '1981'],
      ['World Wide Web (os sites)', '1991'], ['Smartphones com tela de toque se popularizam', '2007'], ['IA generativa se populariza (assistentes de texto e imagem)', '2022–2023']] },
  geracoes: { tipo: 'pares', titulo: 'Jogo da memória: gerações', icone: '🧠',
    instr: 'Encontre os pares: cada geração de computadores com a tecnologia que a marcou.',
    pares: [['1ª geração', 'Válvulas'], ['2ª geração', 'Transistores'], ['3ª geração', 'Circuitos integrados'], ['4ª geração', 'Microprocessadores'], ['5ª geração', 'IA, nuvem e IoT'], ['ENIAC', '30 toneladas e 160 m²']] },

  /* ---------- Aula 04 ---------- */
  tipos: { tipo: 'classificar', titulo: 'Que tipo de computador é?', icone: '🗂️',
    instr: 'Classifique cada equipamento.', cestos: ['Pessoal', 'Servidor / nuvem', 'Supercomputador', 'Embarcado / IoT'],
    cartas: [['Notebook do aluno', 0], ['Smartphone', 0], ['Chromebook da escola', 0], ['Desktop do laboratório', 0],
      ['Computador que hospeda o site da escola', 1, 'Fica ligado 24 h servindo páginas pela rede.'], ['Data center do Google Drive', 1], ['Servidor de um jogo online', 1],
      ['El Capitan (EUA)', 2, '2º mais rápido do mundo na lista TOP500 de novembro de 2026.'], ['Simulação do clima do planeta', 2], ['LineShine (China)', 2, '1º lugar na lista TOP500 de novembro de 2026.'],
      ['Máquina de cartão', 3, 'Tem processador próprio dedicado a uma função.'], ['Smart TV', 3], ['Arduino controlando um semáforo', 3], ['Smartwatch', 3], ['Freio ABS do carro', 3]] },

  /* ---------- Aula 05 ---------- */
  softwares: { tipo: 'classificar', titulo: 'Sistema, aplicativo ou utilitário?', icone: '💿',
    instr: 'Classifique cada software.', cestos: ['Sistema operacional', 'Aplicativo', 'Software de sistema / utilitário'],
    cartas: [['Windows 11', 0], ['Ubuntu Linux', 0], ['Android', 0], ['iOS', 0], ['macOS', 0],
      ['Microsoft Word', 1], ['Google Chrome', 1], ['Minecraft', 1], ['Planilha eletrônica', 1], ['Canva', 1],
      ['Driver da placa de vídeo', 2, 'Drivers fazem a ponte entre o sistema e o hardware.'], ['Firmware UEFI da placa-mãe', 2], ['Antivírus', 2], ['Compactador de arquivos (ZIP)', 2], ['Desfragmentador / otimizador de disco', 2]] },

  /* ---------- Aula 06 ---------- */
  golpe: { tipo: 'classificar', titulo: 'Golpe ou seguro?', icone: '🎣',
    instr: 'Leia cada situação e decida: é golpe ou é seguro? Depois leia a explicação.', cestos: ['🚨 Golpe', '✅ Seguro'],
    cartas: [
      ['SMS: “Seu Pix foi bloqueado! Acesse bit.ly/desbloqueio e informe sua senha.”', 0, 'Urgência + link encurtado + pedido de senha. Bancos não pedem senha por mensagem.'],
      ['WhatsApp: “Oi mãe, troquei de número. Me faz um Pix urgente?”', 0, 'Golpe do falso parente. Ligue para o número antigo antes de qualquer transferência.'],
      ['E-mail com anexo “boleto_atrasado.pdf.exe”', 0, 'Extensão dupla: o arquivo é um programa (.exe) disfarçado de PDF.'],
      ['“Parabéns, você ganhou um celular! Pague só R$ 19,90 de frete.”', 0, 'Prêmio que você não concorreu = isca.'],
      ['Ligação do “suporte da Microsoft” dizendo que seu PC tem vírus e pedindo acesso remoto', 0, 'Empresas não ligam oferecendo suporte. Nunca permita acesso remoto a desconhecidos.'],
      ['Vídeo de um famoso indicando investimento que rende 300% ao mês', 0, 'Provável deepfake. Promessa de lucro fácil é sinal clássico de golpe.'],
      ['Pendrive achado no estacionamento com a etiqueta “Salários 2026”', 0, 'Isca USB: pode instalar malware assim que for conectado.'],
      ['Código de verificação chegou logo depois de VOCÊ tentar entrar na sua conta', 1, 'É a verificação em duas etapas funcionando. Só não passe o código para ninguém.'],
      ['Atualização do sistema aparece em Configurações > Windows Update', 1, 'Atualizações pelo próprio sistema são seguras e corrigem falhas.'],
      ['Login da conta gov.br feito digitando o endereço gov.br no navegador', 1, 'Digitar o endereço oficial evita sites falsos.'],
      ['Aplicativo do banco pedindo para ativar a biometria dentro do próprio app', 1, 'Configuração feita no app oficial, iniciada por você.'],
      ['Loja desconhecida com 90% de desconto e pagamento só por Pix', 0, 'Preço bom demais + pagamento sem proteção = provável loja falsa.']
    ] },
  malware: { tipo: 'pares', titulo: 'Jogo da memória: códigos maliciosos', icone: '🦠',
    instr: 'Encontre o par: tipo de ameaça e sua característica.',
    pares: [['Vírus', 'Precisa de um arquivo hospedeiro'], ['Worm', 'Se espalha sozinho pela rede'], ['Cavalo de Troia', 'Parece útil, mas é malicioso'], ['Ransomware', 'Criptografa os arquivos e pede resgate'],
      ['Spyware', 'Espiona e envia seus dados'], ['Keylogger', 'Registra tudo o que é digitado'], ['Phishing', 'Isca para roubar senhas'], ['Botnet', 'Rede de computadores “zumbis”']] },

  /* ---------- Aula 07 ---------- */
  componentes: { tipo: 'pares', titulo: 'Jogo da memória: componentes', icone: '🧩',
    instr: 'Ligue cada componente à sua função.',
    pares: [['Processador', 'Executa as instruções'], ['Memória RAM', 'Guarda os programas em uso'], ['SSD', 'Guarda os dados mesmo desligado'], ['Placa-mãe', 'Interliga todos os componentes'],
      ['Fonte', 'Converte a energia da tomada'], ['Placa de vídeo', 'Gera as imagens do monitor'], ['Cooler', 'Retira o calor do processador'], ['Gabinete', 'Abriga e protege as peças']] },

  /* ---------- Aula 08 ---------- */
  arqorg: { tipo: 'classificar', titulo: 'Arquitetura ou organização?', icone: '🏛️',
    instr: 'Arquitetura = O QUE o computador faz (visível ao programador). Organização = COMO isso é implementado no hardware.', cestos: ['Arquitetura (o quê)', 'Organização (como)'],
    cartas: [['Ter ou não uma instrução de multiplicação', 0], ['Multiplicar com um circuito próprio ou com somas repetidas', 1], ['Conjunto de instruções x86 ou ARM', 0], ['Tamanho da palavra de dados (32 ou 64 bits)', 0],
      ['Frequência do clock (GHz)', 1], ['Tipo de memória usada (DDR4 ou DDR5)', 1], ['Quantidade de registradores que o programa pode usar', 0], ['Tecnologia de fabricação (nanômetros)', 1],
      ['Modos de endereçamento da memória', 0], ['Tamanho da memória cache', 1]] },
  arduinoPecas: { tipo: 'pares', titulo: 'Arduino: peça e função', icone: '🔌',
    instr: 'Ligue cada componente usado no simulador à sua função.',
    pares: [['LED', 'Saída luminosa'], ['Resistor 220 Ω', 'Limita a corrente do LED'], ['Botão', 'Entrada digital (0 ou 1)'], ['Potenciômetro', 'Entrada analógica (0 a 1023)'],
      ['Sensor ultrassônico', 'Mede distância pelo eco'], ['Buzzer', 'Saída sonora'], ['Sensor de luz (LDR)', 'Mede a luminosidade'], ['ATmega328P', 'Microcontrolador do Arduino Uno']] },

  /* ---------- Aula 09 ---------- */
  ciclo: { tipo: 'ordenar', titulo: 'Ciclo de instrução da CPU', icone: '🔁',
    instr: 'Coloque em ordem as etapas que a CPU repete bilhões de vezes por segundo.', topo: 'Primeiro', base: 'Último',
    itens: [['O contador de programa (PC) indica o endereço da próxima instrução', ''], ['BUSCA: a instrução é trazida da memória para o registrador de instrução', 'fetch'], ['DECODIFICAÇÃO: a unidade de controle interpreta a instrução', 'decode'],
      ['Os dados (operandos) são buscados nos registradores ou na memória', ''], ['EXECUÇÃO: a ULA faz o cálculo ou a comparação', 'execute'], ['O resultado é gravado em um registrador ou na memória', 'write-back'], ['O PC avança e o ciclo recomeça', '']] },
  cpuQuiz: { tipo: 'quiz', titulo: 'Quiz do processador', icone: '⚙️', tempo: 20,
    q: [
      ['Qual parte da CPU faz contas e comparações?', ['Unidade de controle', 'ULA', 'Cache', 'Barramento'], 1, 'A ULA (Unidade Lógica e Aritmética) executa as operações.'],
      ['Qual é a memória mais rápida do computador?', ['RAM', 'Cache L3', 'Registradores', 'SSD'], 2, 'Registradores ficam dentro do núcleo e trabalham na velocidade da CPU.'],
      ['Arquitetura com conjunto reduzido de instruções, usada nos celulares:', ['CISC', 'RISC (ARM)', 'x86', 'IDE'], 1, 'ARM é RISC: instruções simples e baixo consumo.'],
      ['O “F” no Intel Core i5-14400F indica que o processador…', ['é mais rápido', 'não tem vídeo integrado', 'é para notebook', 'é falso'], 1, 'Sem vídeo integrado: precisa de placa de vídeo.'],
      ['O clock de 4 GHz significa…', ['4 bilhões de ciclos por segundo', '4 núcleos', '4 GB de cache', '4 mil instruções'], 0, 'Giga = bilhão; hertz = ciclos por segundo.'],
      ['Qual cache é a maior e é compartilhada entre os núcleos?', ['L1', 'L2', 'L3', 'Registrador'], 2, 'L3 é maior e mais lenta que L1 e L2, e fica no próprio chip.']
    ] },

  /* ---------- Aula 10 ---------- */
  hierarquia: { tipo: 'ordenar', titulo: 'Hierarquia de memória', icone: '🏗️',
    instr: 'Ordene da memória MAIS RÁPIDA (e cara) para a MAIS LENTA (e barata por GB).', topo: 'Mais rápida', base: 'Mais lenta',
    itens: [['Registradores', 'dentro do núcleo'], ['Cache L1', ''], ['Cache L2', ''], ['Cache L3', ''], ['Memória RAM (DDR5)', ''], ['SSD NVMe', ''], ['HD (disco rígido)', ''], ['Backup em fita / nuvem', '']] },
  volatil: { tipo: 'classificar', titulo: 'Volátil ou não volátil?', icone: '🔋',
    instr: 'A memória perde o conteúdo quando falta energia?', cestos: ['Volátil (perde)', 'Não volátil (mantém)'],
    cartas: [['Memória RAM', 0], ['Cache L1', 0], ['Registradores', 0], ['Memória de vídeo (VRAM)', 0], ['SSD', 1], ['HD', 1], ['Pendrive', 1], ['Cartão de memória', 1], ['Flash do firmware UEFI', 1], ['ROM', 1]] },

  /* ---------- Aula 11 ---------- */
  es: { tipo: 'classificar', titulo: 'Entrada, saída ou os dois?', icone: '↔️',
    instr: 'Do ponto de vista do processador: o dispositivo envia dados (entrada), recebe dados (saída) ou faz os dois?', cestos: ['Entrada', 'Saída', 'Entrada e saída'],
    cartas: [['Teclado', 0], ['Microfone', 0], ['Webcam', 0], ['Leitor biométrico', 0], ['Sensor de luz do Arduino', 0], ['Botão do Arduino', 0],
      ['Monitor', 1], ['Impressora', 1], ['Caixa de som', 1], ['Projetor', 1], ['LED do Arduino', 1], ['Buzzer do Arduino', 1],
      ['Tela touchscreen', 2], ['Impressora multifuncional', 2], ['Pendrive', 2], ['Placa de rede', 2], ['Headset com microfone', 2]] },
  arduinoCodigo: { tipo: 'quiz', titulo: 'Quiz: lendo código Arduino', icone: '💡', tempo: 30,
    q: [
      ['O que faz pinMode(13, OUTPUT)?', ['Lê o pino 13', 'Configura o pino 13 como saída', 'Liga o LED', 'Espera 13 ms'], 1, 'pinMode só configura; quem liga é digitalWrite.'],
      ['digitalWrite(13, HIGH) coloca no pino…', ['0 V', '5 V (nível 1)', '1023', '255'], 1, 'HIGH = 1 = 5 V no Arduino Uno.'],
      ['analogRead(A0) devolve valores de…', ['0 a 1', '0 a 255', '0 a 1023', '0 a 5'], 2, 'O conversor A/D do Uno tem 10 bits: 2^10 = 1024 valores.'],
      ['Qual função ESPERA sem fazer mais nada?', ['loop()', 'delay()', 'setup()', 'Serial.print()'], 1, 'delay(1000) espera 1 segundo – e o processador fica “ocupado”.'],
      ['Para um botão não perder cliques enquanto o programa está ocupado, usamos…', ['polling com delay grande', 'interrupção (attachInterrupt)', 'mais LEDs', 'analogWrite'], 1, 'A interrupção avisa o processador na hora, como o teclado do PC.'],
      ['Quantas vezes o setup() é executado?', ['Nenhuma', 'Uma vez, ao ligar', 'Sem parar', 'A cada clique'], 1, 'setup() roda uma vez; loop() repete para sempre.']
    ] },

  /* ---------- Aula 12 ---------- */
  legado: { tipo: 'classificar', titulo: 'Atual ou legado?', icone: '🕰️',
    instr: 'Esse padrão ainda é usado em PCs novos ou é coisa do passado?', cestos: ['Atual', 'Legado'],
    cartas: [['PCI Express', 0], ['M.2 NVMe', 0], ['USB-C', 0], ['DDR5', 0], ['HDMI', 0], ['DisplayPort', 0], ['SATA', 0, 'Ainda usado para HDs e SSDs de 2,5".'],
      ['AGP', 1], ['IDE / PATA', 1], ['Porta paralela (impressora)', 1], ['Porta serial COM', 1], ['PS/2', 1, 'Ainda aparece em algumas placas, mas é legado.'], ['Slot PCI', 1], ['Fonte AT', 1], ['Disquete', 1]] },
  conectores: { tipo: 'pares', titulo: 'Jogo da memória: conectores e slots', icone: '🔗',
    instr: 'Ligue cada conector ao que se conecta nele.',
    pares: [['PCIe x16', 'Placa de vídeo'], ['DIMM', 'Memória RAM'], ['M.2', 'SSD NVMe'], ['ATX 24 pinos', 'Energia da placa-mãe'], ['EPS 8 pinos', 'Energia do processador'], ['CPU_FAN', 'Ventoinha do cooler'], ['F_PANEL', 'Botões e LEDs do gabinete'], ['SATA', 'HD ou SSD 2,5"']] },

  /* ---------- Aula 13 ---------- */
  prevcorr: { tipo: 'classificar', titulo: 'Preventiva ou corretiva?', icone: '🛠️',
    instr: 'A ação evita problemas (preventiva) ou conserta algo que já deu defeito (corretiva)?', cestos: ['Preventiva', 'Corretiva'],
    cartas: [['Limpar a poeira do cooler a cada 6 meses', 0], ['Fazer backup semanal', 0], ['Instalar atualizações do sistema', 0], ['Monitorar a temperatura da CPU', 0], ['Verificar o SMART do SSD', 0], ['Organizar os cabos para melhorar o fluxo de ar', 0],
      ['Trocar a fonte queimada', 1], ['Reinstalar o sistema corrompido', 1], ['Trocar o SSD com falha', 1], ['Recuperar arquivos apagados', 1], ['Trocar a bateria CMOS descarregada', 1], ['Remover um vírus que já infectou o PC', 1]] },
  detetive: { tipo: 'quiz', titulo: 'Detetive técnico: sintoma → causa', icone: '🔍', tempo: 30,
    instr: 'Leia o sintoma relatado pelo cliente e aponte a causa mais provável.',
    q: [
      ['Nada acontece ao apertar o botão: nenhuma luz, nenhuma ventoinha.', ['Memória solta', 'Fonte sem energia ou queimada', 'Vírus', 'Monitor desligado'], 1, 'Sem nenhum sinal de energia, comece pela alimentação: tomada, chave da fonte, fonte.'],
      ['Liga, as ventoinhas giram, mas não há imagem e a placa dá bipes; o LED DRAM fica aceso.', ['Memória RAM mal encaixada', 'HD queimado', 'Sistema corrompido', 'Teclado com defeito'], 0, 'O LED DRAM e os bipes apontam a memória.'],
      ['Desliga sozinho depois de alguns minutos, com a ventoinha muito barulhenta.', ['Superaquecimento', 'Bateria CMOS', 'Driver de som', 'Placa de rede'], 0, 'Poeira, pasta térmica ressecada ou cooler solto.'],
      ['Data e hora voltam para 2020 sempre que o PC sai da tomada.', ['Fonte fraca', 'Bateria CMOS descarregada', 'SSD cheio', 'Vírus'], 1, 'A bateria CR2032 mantém o relógio e as configurações do UEFI.'],
      ['Mensagem: “Nenhum dispositivo de inicialização encontrado”.', ['Memória', 'Disco sem sistema, desconectado ou com falha', 'Monitor', 'Processador'], 1, 'Confira cabos, SMART do disco e a ordem de boot.'],
      ['PC com placa de vídeo liga normal, mas o monitor diz “Sem sinal”.', ['Processador queimado', 'Cabo do monitor na saída da placa-mãe', 'Memória', 'Fonte'], 1, 'Com placa de vídeo, o cabo vai na saída dela.'],
      ['Aparece “CPU Fan Error” na tela de inicialização.', ['Ventoinha do cooler não conectada no CPU_FAN', 'Vírus', 'Placa de vídeo', 'Teclado'], 0, 'A placa não detecta a rotação da ventoinha do processador.'],
      ['O PC ficou muito lento e o SMART indica “falha iminente”.', ['Trocar o mouse', 'Fazer backup já e trocar o disco', 'Aumentar o brilho', 'Formatar o pendrive'], 1, 'Disco morrendo: salve os dados primeiro!']
    ] },
  'montapc-diag': { tipo: 'link', titulo: 'MontaPC Lab – Assistência técnica', icone: '🩺', href: '../index.html',
    instr: '8 ordens de serviço com defeitos reais para diagnosticar e consertar.' },

  /* ---------- Aula 14 ---------- */
  sequencia: { tipo: 'ordenar', titulo: 'Sequência correta da montagem', icone: '📋',
    instr: 'Coloque os passos da montagem em ordem.', topo: 'Primeiro passo', base: 'Último passo',
    itens: [['Desligar da tomada e colocar a pulseira antiestática', ''], ['Instalar o processador no soquete (trava aberta, triângulo alinhado)', ''], ['Aplicar pasta térmica e fixar o cooler', ''],
      ['Encaixar as memórias (A2 e B2)', ''], ['Instalar o SSD M.2', ''], ['Fixar a placa-mãe no gabinete', ''], ['Instalar a fonte e ligar os cabos 24 pinos e EPS', ''],
      ['Instalar a placa de vídeo e ligar o cabo PCIe', ''], ['Ligar o painel frontal (F_PANEL)', ''], ['Primeiro teste: POST e UEFI', ''], ['Instalar o sistema operacional e os drivers', '']] },
  montapc: { tipo: 'link', titulo: 'MontaPC Lab – Missões de montagem', icone: '🖥️', href: '../index.html',
    instr: 'Monte o PC com chave de fenda, cabos, UEFI e instalação do sistema.' },

  /* ---------- Aula 15 ---------- */
  descarte: { tipo: 'classificar', titulo: 'Para onde vai esta peça?', icone: '♻️',
    instr: 'Decida o destino correto de cada item da caixa de sucata.', cestos: ['Reaproveitar / doar', 'Reciclar (logística reversa)', 'Resíduo perigoso (coleta especial)'],
    cartas: [['Pente de memória funcionando', 0], ['Teclado e mouse funcionando', 0], ['SSD funcionando, depois de apagar os dados com segurança', 0, 'Sempre apague os dados antes de doar (LGPD).'],
      ['Placa-mãe queimada', 1], ['Gabinete metálico amassado', 1], ['Cabos de cobre', 1], ['Celular quebrado (sem a bateria)', 1], ['Cartucho de tinta vazio', 1],
      ['Bateria de notebook estufada', 2, 'Risco de incêndio: nunca no lixo comum.'], ['Pilhas e baterias', 2], ['Bateria CR2032 da placa-mãe', 2], ['Monitor de tubo (CRT) antigo', 2, 'Contém chumbo no vidro.'], ['Lâmpada fluorescente', 2, 'Contém mercúrio.']] },

  /* ---------- Aula 16 ---------- */
  show: { tipo: 'quiz', titulo: 'Show do Hardware', icone: '🏆', tempo: 20, sortear: 15,
    instr: 'Revisão geral com 15 perguntas sorteadas. Ideal no modo turma (duas equipes).',
    q: [
      ['Quem construiu o Colossus, usado para decifrar códigos na 2ª Guerra?', ['Alan Turing', 'Tommy Flowers', 'Charles Babbage', 'Bill Gates'], 1, 'Turing trabalhou em Bletchley Park, mas o Colossus foi projetado por Tommy Flowers.'],
      ['Qual geração é marcada pelo microprocessador?', ['2ª', '3ª', '4ª', '1ª'], 2, '4ª geração (a partir de 1971).'],
      ['Qual software faz a ponte entre o sistema e uma peça de hardware?', ['Driver', 'Planilha', 'Navegador', 'Compactador'], 0, 'Drivers permitem que o sistema use o hardware.'],
      ['Mensagem com link encurtado pedindo sua senha com urgência é…', ['segura', 'phishing', 'atualização', 'backup'], 1, 'Urgência + link + senha = phishing.'],
      ['Ransomware…', ['acelera o PC', 'criptografa arquivos e pede resgate', 'limpa vírus', 'é um antivírus'], 1, 'Backup é a melhor defesa.'],
      ['O modelo de von Neumann tem…', ['só memória', 'entrada, processamento, memória e saída', 'só processador', 'só rede'], 1, 'É a base dos computadores até hoje.'],
      ['A memória cache fica entre…', ['o SSD e a nuvem', 'o processador e a RAM', 'o monitor e o teclado', 'a fonte e a tomada'], 1, 'Ela evita que a CPU espere pela RAM.'],
      ['Pentes DDR4 encaixam em slots DDR5?', ['Sim', 'Não, o chanfro é diferente', 'Só com adaptador', 'Só em notebooks'], 1, 'Os chanfros ficam em posições diferentes.'],
      ['No Arduino, um sensor de luz é um dispositivo de…', ['saída', 'entrada', 'armazenamento', 'energia'], 1, 'Envia informação para o microcontrolador.'],
      ['DMA permite que…', ['periféricos acessem a memória sem ocupar a CPU', 'o PC ligue mais rápido', 'a tela fique colorida', 'o mouse funcione'], 0, 'Usado em discos e placas de rede.'],
      ['Qual slot recebe a placa de vídeo atual?', ['AGP', 'PCI Express x16', 'IDE', 'DIMM'], 1, 'AGP é legado.'],
      ['O Windows 11 exige no UEFI…', ['TPM 2.0 e Inicialização Segura', 'porta paralela', 'disquete', 'BIOS legado'], 0, 'Sem isso o instalador recusa.'],
      ['Limpar a poeira do cooler é manutenção…', ['corretiva', 'preventiva', 'destrutiva', 'lógica'], 1, 'Evita superaquecimento.'],
      ['Antes de doar um computador, deve-se…', ['quebrar o HD', 'apagar os dados com segurança', 'tirar a memória', 'pintar o gabinete'], 1, 'Protege dados pessoais (LGPD).'],
      ['Bateria estufada vai para…', ['o lixo comum', 'coleta especial de pilhas e baterias', 'o reciclável de papel', 'o esgoto'], 1, 'Risco de incêndio e contaminação.'],
      ['1 byte tem quantos valores possíveis?', ['8', '100', '256', '1024'], 2, '2^8 = 256 (0 a 255).'],
      ['O LED de diagnóstico “CPU” aceso logo após trocar a fonte sugere…', ['cabo EPS desconectado', 'monitor errado', 'vírus', 'teclado'], 0, 'O processador está sem energia própria.'],
      ['Quem fixa a placa-mãe sem encostar no metal do gabinete?', ['Espaçadores (standoffs)', 'Pasta térmica', 'Fita isolante', 'Cola quente'], 0, 'Evitam curto-circuito.']
    ] }
};

/* ---------- MontaPC 3D: uma missão 3D em cada aula ---------- */
AULAS.forEach(a => {
  const id = 'lab3d-' + a.n;
  JOGOS[id] = { tipo: 'link', titulo: 'MontaPC 3D – missão da Aula ' + a.n, icone: '🧊', href: '../lab3d/index.html?aula=' + a.n,
    instr: 'Abre o computador em 3D direto na missão desta aula (tour guiado e desafio de clicar na peça certa).' };
  a.jogos.push(id);
});
