# MontaPC Lab

Simulador educacional de **montagem, configuração e manutenção de computadores**, feito para a disciplina **Informática 3 (Hardware)** do Técnico em Informática da ETE Mascarenhas.

Roda direto no navegador (HTML + CSS + JavaScript puro, sem bibliotecas e sem servidor). Funciona em computadores do laboratório, Chromebooks e telas de toque.

## O que o aluno faz

**Missões de montagem** (3 missões: escritório, gamer, livre)
- Segurança: pulseira antiestática, retirar o cabo de força antes de abrir o gabinete.
- Abrir o gabinete soltando os parafusos com a **chave Phillips** (segurar o clique sobre o parafuso).
- **Arrastar e soltar** as peças: placa-mãe, processador, cooler, memórias, SSD M.2, HD/SSD SATA, placa de vídeo e fonte.
- Compatibilidade: soquete (AM4 / AM5 / LGA1700), DDR4 x DDR5, processador sem vídeo integrado (sufixo F), fonte sem cabo PCIe.
- Processador com orientação (triângulo), trava do soquete, pasta térmica (pouca, ideal ou em excesso), aperto dos parafusos.
- Memórias em dual channel (A2/B2), cabos 24 pinos, EPS 8 pinos, PCIe 8 pinos, SATA, CPU_FAN e o painel frontal (F_PANEL) com o manual da placa.
- Ligar o PC: LEDs de diagnóstico (CPU, DRAM, VGA, BOOT), bipes, temperatura e desligamento por superaquecimento.
- **UEFI**: perfil XMP/EXPO, TPM 2.0, Secure Boot, ordem de boot e menu de boot (F11).
- **Instalação do sistema** pelo pendrive (Windows 11 ou Ubuntu): requisitos, teclado ABNT2, escolha do disco (SSD x HD), o “loop” de iniciar pelo pendrive de novo, configuração inicial e **instalação de drivers**.

**Assistência técnica** (8 ordens de serviço + uma aleatória)
Fonte queimada, memória mal encaixada, superaquecimento (poeira e pasta ressecada), monitor na saída de vídeo errada, SSD com falha (SMART), bateria do CMOS fraca, botão do painel frontal desconectado e cabo EPS desconectado. O aluno observa os sintomas, usa multímetro, pincel, pasta térmica e peças de reposição, testa o PC até a área de trabalho e emite o laudo. Há três níveis de dica, que custam pontos.

No final sai um **relatório** com pontuação, tempo, checklist, erros cometidos e peças descartadas, que pode ser impresso ou salvo em PDF para entregar ao professor.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub, por exemplo `montapc-lab`.
2. Envie **todo o conteúdo desta pasta** para a raiz do repositório (`index.html`, `css/`, `js/` e este README). Pelo site, use *Add file → Upload files* e arraste os arquivos e as pastas.
3. No repositório, abra **Settings → Pages**.
4. Em *Build and deployment*, escolha **Deploy from a branch**, branch `main` e pasta `/ (root)`. Clique em **Save**.
5. Depois de 1 ou 2 minutos, o jogo fica disponível em `https://SEU-USUARIO.github.io/montapc-lab/`.

Para testar sem internet, basta abrir o `index.html` com dois cliques.

## Estrutura

```
index.html        página principal
css/style.css     visual
js/data.js        peças, missões, ordens de serviço e ferramentas (edite aqui para criar novos casos)
js/engine.js      estado do jogo e regras da montagem
js/monitor.js     POST, UEFI, instalação do sistema e área de trabalho
js/view.js        bancada (SVG), arrastar e soltar, janelas e dicas
js/app.js         menu, laudo e relatório
```

### Criar uma nova ordem de serviço

Em `js/data.js`, copie um item da lista `CASES`, altere `id`, `title`, `client` e `complaint` e escreva em `apply` o defeito sobre o estado do PC (por exemplo, `s.cables.sataData = false`). Se precisar de uma causa nova, acrescente-a em `CAUSES`, as dicas em `DIAG_HINTS` (`js/view.js`) e a condição em `defectActive()` (`js/engine.js`).

## Observações

- O progresso (nome, turma e melhores pontuações) fica guardado só no navegador do aluno (localStorage).
- Nomes de produtos e de sistemas aparecem apenas como referência técnica; não há logotipos nem imagens de terceiros. Todos os gráficos são desenhados pelo próprio código.
- Licença MIT: pode usar, adaptar e compartilhar.
