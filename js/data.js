/* MontaPC Lab – catálogo de peças, missões e ordens de serviço
   Projeto educacional (INF3 – ETE Mascarenhas). Licença MIT. */
'use strict';

const PARTS = {
  mb_am5: {
    type: 'mb', name: 'Placa-mãe B650M (AM5)', socket: 'AM5', ram: 'DDR5', form: 'micro-ATX',
    color: '#1d3a2c',
    desc: 'Soquete AM5 • memória DDR5 • 1x M.2 NVMe • PCIe x16 • 4x SATA • formato micro-ATX'
  },
  mb_lga1700: {
    type: 'mb', name: 'Placa-mãe B760 (LGA1700) DDR4', socket: 'LGA1700', ram: 'DDR4', form: 'ATX',
    color: '#232a36',
    desc: 'Soquete LGA1700 • memória DDR4 • 1x M.2 NVMe • PCIe x16 • 4x SATA • formato ATX'
  },
  cpu_r5_7600: {
    type: 'cpu', name: 'AMD Ryzen 5 7600', socket: 'AM5', tdp: 65, igpu: true, brand: 'AMD',
    desc: 'Soquete AM5 • 6 núcleos / 12 threads • vídeo integrado básico • 65 W'
  },
  cpu_i5_14400f: {
    type: 'cpu', name: 'Intel Core i5-14400F', socket: 'LGA1700', tdp: 65, igpu: false, brand: 'Intel',
    desc: 'Soquete LGA1700 • 10 núcleos / 16 threads • SEM vídeo integrado (sufixo F) • 65 W'
  },
  cpu_r5_5600g: {
    type: 'cpu', name: 'AMD Ryzen 5 5600G', socket: 'AM4', tdp: 65, igpu: true, brand: 'AMD',
    desc: 'Soquete AM4 • 6 núcleos / 12 threads • vídeo integrado • 65 W'
  },
  cooler_box: {
    type: 'cooler', name: 'Cooler a ar (padrão)',
    desc: 'Compatível com AM4, AM5 e LGA1700 • ventoinha com conector de 4 pinos (PWM)'
  },
  ram_ddr5: {
    type: 'ram', name: 'Memória 16 GB DDR5-5600', ramType: 'DDR5', size: 16,
    desc: 'Módulo DIMM DDR5 • 16 GB • 5600 MT/s (perfil EXPO/XMP)'
  },
  ram_ddr4: {
    type: 'ram', name: 'Memória 8 GB DDR4-3200', ramType: 'DDR4', size: 8,
    desc: 'Módulo DIMM DDR4 • 8 GB • 3200 MT/s (perfil XMP)'
  },
  ssd_nvme: {
    type: 'm2', name: 'SSD M.2 NVMe 1 TB', size: 1000, diskKind: 'SSD NVMe',
    desc: 'Encaixe M.2 2280 • NVMe PCIe 4.0 • até ~5000 MB/s'
  },
  hd_sata: {
    type: 'drive', name: 'HD SATA 2 TB 7200 rpm', size: 2000, diskKind: 'HD SATA',
    desc: 'Disco rígido 3,5" • SATA III • ~200 MB/s • precisa de cabo de dados e de energia SATA'
  },
  ssd_sata: {
    type: 'drive', name: 'SSD SATA 2,5" 480 GB', size: 480, diskKind: 'SSD SATA',
    desc: 'SSD 2,5" • SATA III • ~550 MB/s • precisa de cabo de dados e de energia SATA'
  },
  gpu_4060: {
    type: 'gpu', name: 'Placa de vídeo GeForce RTX 4060 8 GB', tdp: 115,
    desc: 'PCI Express x16 • 115 W • precisa de 1 conector PCIe de 8 pinos da fonte • saídas HDMI e DisplayPort'
  },
  psu_400: {
    type: 'psu', name: 'Fonte 400 W 80 PLUS', watts: 400, pcie: false,
    desc: '400 W • 24 pinos • EPS 8 pinos • 2x SATA • SEM cabo PCIe para placa de vídeo'
  },
  psu_650: {
    type: 'psu', name: 'Fonte 650 W 80 PLUS Bronze', watts: 650, pcie: true,
    desc: '650 W • 24 pinos • EPS 8 pinos • 2x PCIe 8 pinos (6+2) • 4x SATA'
  },
  battery_cr2032: {
    type: 'battery', name: 'Bateria CR2032 (nova)',
    desc: 'Bateria de lítio 3 V que mantém data, hora e configurações do UEFI (CMOS)'
  }
};

/* Missões de montagem */
const MISSIONS = [
  {
    id: 'm1', title: 'PC de escritório para a secretaria',
    level: 'Básico',
    brief: 'A secretaria da escola precisa de um computador para documentos, planilhas e videochamadas. ' +
      'Não há verba para placa de vídeo: o processador precisa ter vídeo integrado. ' +
      'Monte o PC, configure o UEFI e instale um sistema operacional com os drivers.',
    inventory: ['mb_am5', 'mb_lga1700', 'cpu_r5_7600', 'cpu_r5_5600g', 'cooler_box',
      'ram_ddr5', 'ram_ddr5', 'ram_ddr4', 'ram_ddr4', 'ssd_nvme', 'hd_sata', 'psu_400', 'psu_650'],
    needGpu: false, os: 'any'
  },
  {
    id: 'm2', title: 'PC gamer para o laboratório de jogos digitais',
    level: 'Intermediário',
    brief: 'O laboratório de jogos digitais vai receber um PC com placa de vídeo dedicada. ' +
      'O processador escolhido NÃO tem vídeo integrado. Atenção à fonte: a placa de vídeo precisa de energia própria. ' +
      'Instale o Windows 11 (exige TPM 2.0 e Inicialização Segura).',
    inventory: ['mb_lga1700', 'mb_am5', 'cpu_i5_14400f', 'cpu_r5_7600', 'cooler_box',
      'ram_ddr4', 'ram_ddr4', 'ram_ddr5', 'ram_ddr5', 'ssd_nvme', 'hd_sata', 'gpu_4060', 'psu_400', 'psu_650'],
    needGpu: true, os: 'win11'
  },
  {
    id: 'm3', title: 'Montagem livre',
    level: 'Livre',
    brief: 'Todas as peças estão na bancada. Escolha uma combinação compatível, monte, teste e instale o sistema que preferir.',
    inventory: ['mb_am5', 'mb_lga1700', 'cpu_r5_7600', 'cpu_i5_14400f', 'cpu_r5_5600g', 'cooler_box',
      'ram_ddr5', 'ram_ddr5', 'ram_ddr4', 'ram_ddr4', 'ssd_nvme', 'ssd_sata', 'hd_sata', 'gpu_4060', 'psu_400', 'psu_650'],
    needGpu: false, os: 'any'
  }
];

/* Ordens de serviço (modo Assistência Técnica) */
const BUILD_AMD = { mb: 'mb_am5', cpu: 'cpu_r5_7600', ram: [null, 'ram_ddr5', null, 'ram_ddr5'], m2: 'ssd_nvme', drive: null, gpu: null, psu: 'psu_650', os: 'win11' };
const BUILD_INTEL = { mb: 'mb_lga1700', cpu: 'cpu_i5_14400f', ram: [null, 'ram_ddr4', null, 'ram_ddr4'], m2: 'ssd_nvme', drive: 'hd_sata', gpu: 'gpu_4060', psu: 'psu_650', os: 'win11' };

const CAUSES = {
  psu: 'Fonte de alimentação queimada',
  ram: 'Memória RAM mal encaixada',
  thermal: 'Superaquecimento: cooler sujo e pasta térmica ressecada',
  monitor: 'Cabo do monitor ligado na saída de vídeo errada',
  disk: 'Falha no dispositivo de armazenamento',
  cmos: 'Bateria do CMOS (CR2032) descarregada',
  fpanel: 'Cabo do botão liga/desliga (painel frontal) desconectado',
  eps: 'Cabo de energia do processador (EPS 8 pinos) desconectado',
  virus: 'Vírus no sistema operacional',
  mobo: 'Placa-mãe queimada',
  gpuDead: 'Placa de vídeo queimada',
  cpuDead: 'Processador queimado'
};

const CASES = [
  {
    id: 'os1', title: 'OS 001 – “Não liga, nada acontece”', cause: 'psu', build: BUILD_AMD,
    client: 'Secretaria',
    complaint: 'Ontem caiu a luz na escola e, quando a energia voltou, o computador não ligou mais. Aperto o botão e não acontece nada: nem luz, nem barulho de ventoinha.',
    spares: ['psu_650', 'ram_ddr5', 'battery_cr2032', 'ssd_nvme'],
    apply: s => { s.defects.psuDead = true; }
  },
  {
    id: 'os2', title: 'OS 002 – “Liga, mas não dá imagem”', cause: 'ram', build: BUILD_AMD,
    client: 'Laboratório 2',
    complaint: 'Depois que o computador foi levado para a outra sala, ele liga, as ventoinhas giram, mas o monitor fica sem imagem. Às vezes ouço uns bipes.',
    spares: ['psu_650', 'ram_ddr5', 'battery_cr2032', 'ssd_nvme'],
    apply: s => { s.parts.ram[3].seated = false; }
  },
  {
    id: 'os3', title: 'OS 003 – “Desliga sozinho”', cause: 'thermal', build: BUILD_INTEL,
    client: 'Laboratório de jogos',
    complaint: 'O computador liga normalmente, mas depois de um tempo desliga sozinho, sem aviso. Antes de desligar, a ventoinha faz muito barulho. Ele nunca foi limpo.',
    spares: ['psu_650', 'ram_ddr4', 'battery_cr2032', 'ssd_nvme'],
    apply: s => { s.dust = true; s.pasteDry = true; }
  },
  {
    id: 'os4', title: 'OS 004 – “Sem imagem depois da troca de mesa”', cause: 'monitor', build: BUILD_INTEL,
    client: 'Laboratório de jogos',
    complaint: 'Trocaram o computador de mesa e religaram tudo. Ele parece ligar normal, as luzes acendem, mas o monitor mostra “Sem sinal”.',
    spares: ['psu_650', 'ram_ddr4', 'battery_cr2032', 'ssd_nvme'],
    apply: s => { s.rear.monitor = 'mb'; }
  },
  {
    id: 'os5', title: 'OS 005 – “Não encontra o sistema”', cause: 'disk', build: BUILD_AMD,
    client: 'Biblioteca',
    complaint: 'O computador estava muito lento e travando há semanas. Hoje aparece uma mensagem dizendo que não há dispositivo de inicialização. Precisamos dele funcionando com o sistema instalado.',
    spares: ['ssd_nvme', 'psu_650', 'ram_ddr5', 'battery_cr2032'],
    apply: s => { s.defects.diskFail = true; }
  },
  {
    id: 'os6', title: 'OS 006 – “Data e hora sempre erradas”', cause: 'cmos', build: BUILD_AMD,
    client: 'Direção',
    complaint: 'Toda vez que o computador é tirado da tomada, a data e a hora voltam para 2020 e aparece uma mensagem pedindo para apertar F1. Os sites reclamam de certificado inválido.',
    spares: ['battery_cr2032', 'psu_650', 'ram_ddr5', 'ssd_nvme'],
    apply: s => { s.defects.cmosWeak = true; s.bios.timeSet = false; }
  },
  {
    id: 'os7', title: 'OS 007 – “O botão não funciona”', cause: 'fpanel', build: BUILD_INTEL,
    client: 'Laboratório de jogos',
    complaint: 'Um aluno abriu o gabinete para ver as peças. Desde então, apertamos o botão de ligar e nada acontece, mas dá para ver uma luzinha verde acesa dentro do gabinete.',
    spares: ['psu_650', 'ram_ddr4', 'battery_cr2032', 'ssd_nvme'],
    apply: s => { s.cables.fpanel.pwr = false; s.fpanelMap.pwr = null; }
  },
  {
    id: 'os8', title: 'OS 008 – “Ventoinhas giram, mas nada mais”', cause: 'eps', build: BUILD_AMD,
    client: 'Secretaria',
    complaint: 'Um técnico trocou a fonte na semana passada. Agora, quando ligamos, as ventoinhas giram, mas não aparece nada na tela e um LED vermelho fica aceso na placa-mãe.',
    spares: ['psu_650', 'ram_ddr5', 'battery_cr2032', 'ssd_nvme'],
    apply: s => { s.cables.eps8 = false; }
  }
];

const TOOLS = [
  { id: 'hand', label: 'Mão', icon: '✋', tip: 'Arrastar peças, clicar para encaixar, inspecionar e remover' },
  { id: 'screwdriver', label: 'Chave Phillips', icon: '🪛', tip: 'Segure o clique sobre um parafuso para apertar ou soltar' },
  { id: 'paste', label: 'Pasta térmica', icon: '🧴', tip: 'Clique no processador para aplicar (ou limpar a pasta antiga)' },
  { id: 'brush', label: 'Pincel / soprador', icon: '🖌️', tip: 'Clique em uma peça para remover a poeira' },
  { id: 'meter', label: 'Multímetro', icon: '📟', tip: 'Clique na fonte ou na bateria do CMOS para medir a tensão' }
];
