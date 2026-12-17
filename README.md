# Meu Fluxo de Caixa

App para alunos controlarem a própria receita e gastos mês a mês, com login individual e uma planilha visual que mostra o quanto cada um está economizando. Sem build: é `index.html` + Supabase.

## Como funciona

1. O aluno abre o link e entra com a conta do Google, num clique, ou cria uma conta com e-mail e senha (bem simples, só isso).
2. Na primeira vez, três etapas rápidas: quanto ele recebe por mês, quais são os gastos dele e quanto cada um custa por mês (lanches, roupas, tênis, etc.), e por quantos meses ele quer planejar (a partir do mês atual).
3. Depois disso, ele cai direto na "planilha", já preenchida para todo o período escolhido: um gasto por linha e um mês por coluna, com receita, total de gastos, saldo do mês e saldo acumulado calculados sozinhos. Uma segunda aba, "Realizada", usa a mesma grade para comparar o que foi gasto de verdade com o que foi projetado — célula por célula, verde quando gastou menos, vermelha quando gastou mais.
4. Um painel no topo mostra o quanto ele já economizou no total e quanto economizou no mês — pensado para ser motivador. O mesmo painel aparece na aba "Realizada", mas com os números de verdade.

Cada aluno só vê os próprios dados (login separado, protegido por RLS no banco).

## A planilha em tela cheia (o botão "Expandir")

Nas duas abas, o botão **Expandir** abre só a planilha, na tela inteira, pra ver os meses sem ficar arrastando e mexer só nela. A planilha sai do cartão, entra na janela e volta pro lugar ao fechar (não é uma cópia), então tudo o que funciona nela funciona igual ali.

- **O tamanho**: ao abrir, ela já vem com todos os meses na tela, quando dá pra ler. Os botões **−** e **+** (ou dois dedos, em pinça) mudam o tamanho, e o **Ver tudo** encaixa todos os meses na largura. Com meses demais pra caber, o botão diz **Ver mais**.
- **Virar a tela** (só em celular e tablet): no Android, o navegador entra em tela cheia e trava deitado. O iPhone não deixa um site fazer isso, então a janela é que gira e o aluno vira o celular; funciona mesmo com a rotação da tela bloqueada.
- **Fechar**: o botão, o Esc do teclado ou o "voltar" do celular (que não sai da página).
- **Digitar no celular**: ao tocar numa célula, a planilha volta a ficar em pé e no tamanho normal, acima do teclado; ao terminar, volta a ser como estava. O "próximo" do teclado vai pro mês seguinte (na Realizada, pro gasto seguinte).
- Na Projeção, a última linha é o **saldo acumulado**, presa embaixo: dá pra ver ele mudar a cada valor. Essa linha só aparece ali; na página, ele tem o cartão dele.

O código fica em `frontend/js/tela-cheia.js` e `frontend/css/tela-cheia.css`, a **mesma cópia do Simulador da Cíntia**: o que mudar num, copie pro outro. Como a planilha aparece dentro da janela (o que some, os espaços) fica no `styles.css`, em "A planilha em tela cheia".

No celular, fora da tela cheia, o "R$" sai de cada célula (o canto da planilha diz "em R$") pra caberem mais meses.

## Sem internet e o cadastro pela metade

- Se a consulta ao banco falhar ao entrar, aparece **Não deu para abrir a sua planilha**, com o botão de tentar de novo (e ela abre sozinha quando a internet volta). O cadastro inicial só abre para quem é aluno novo de verdade: antes, uma queda de internet levava quem já tinha planilha para o cadastro, e os gastos ficavam repetidos.
- O que o aluno digita no cadastro inicial fica num rascunho no navegador (`rascunho-cadastro:` + o id da conta, em `frontend/js/onboarding.js`). Se ele trocar de aplicativo no meio, continua de onde parou. O rascunho some quando o cadastro é concluído.
- Na aba Realizada, as diferenças só aparecem depois que o aluno preenche algum valor do mês.

## A tela de entrar

A tela de entrar tem dois lados. Num fica a **capa**, que é só deste sistema: o nome, um título, uma frase, dois celulares com telas de verdade e uma figura. No outro, o **cartão de entrar**, igual em todos os sistemas. O visual é o `frontend/css/login.css`, uma **cópia idêntica em todos**: o que mudar num, copie pros outros. Os textos ficam no `index.html` (`class="auth__intro capa"`), e as imagens, em `frontend/img/login/`: `fluxo-…` (`-1` é o celular da frente, `-2` o de trás, cada um no claro e no escuro, e `-figura`). Os celulares são fotos das telas: se uma delas mudar muito, troque o arquivo por uma foto nova, com o mesmo nome e o mesmo tamanho.

No topo da página fica o botão **Acessar outros sistemas**, que leva para a página com todos os sistemas da Financial Experts (https://financialexperts.github.io/Todos-os-Sistemas/). Na tela estreita ele encurta para "Outros sistemas" e, depois de entrar, fica só o ícone. O visual dele é o `frontend/css/outros-sistemas.css`, também uma cópia idêntica em todos.

## Entrar com o Google

Nas telas de entrar e de criar conta, o botão **Continuar com o Google** entra com a conta do Google, sem senha: quem ainda não tem conta ganha uma na hora (com o nome da conta do Google) e passa pela primeira configuração normalmente; quem já tem conta com o mesmo e-mail entra nela mesma.

Para funcionar, no painel do Supabase:

- O Google precisa estar ligado em **Authentication → Sign In / Providers → Google**, com o Client ID e o Client Secret de um cliente OAuth do Google Cloud (que tem que ter `https://xorqsuqjmvkyzgagdxfz.supabase.co/auth/v1/callback` em *URIs de redirecionamento autorizados*). Enquanto ele estiver desligado, o botão só avisa que o login com o Google ainda não está disponível.
- O endereço do app tem que estar em **Authentication → URL Configuration → Redirect URLs** (a mesma lista que o link de "esqueci a senha" já usa), senão o Google devolve o aluno para a *Site URL*.

## Estrutura de arquivos

```
index.html                      shell com as telas: login, primeira configuração, planilha e sem conexão
frontend/
  css/styles.css                todo o estilo visual
  css/tela-cheia.css            a janela da planilha em tela cheia (a mesma no Simulador da Cíntia)
  css/login.css                 a tela de entrar (a mesma em todos os sistemas)
  css/outros-sistemas.css       o botão Acessar outros sistemas (o mesmo em todos)
  img/login/                    as imagens da capa da tela de entrar
  img/link-*.jpg                a imagem da prévia do link (WhatsApp)
  js/config.js                  URL e chave do Supabase
  js/supabaseClient.js          inicializa o cliente Supabase
  js/format.js                  formatação de moeda e parsing de input
  js/dialog.js                  janelas de confirmação próprias do app (remover gasto/mês)
  js/chart.js                   gráfico do saldo acumulado
  js/auth.js                    tela de entrar / criar conta / esqueci a senha
  js/google-auth.js             botão "Continuar com o Google" (o mesmo em todos os sistemas)
  js/onboarding.js              as duas etapas da primeira configuração
  js/tela-cheia.js              o botão "Expandir": tela cheia, tamanho e virar a tela (idem)
  js/sheet.js                   a planilha, os cálculos e a gravação no Supabase
  js/app.js                     roteamento por sessão, tema, liga tudo
backend/
  js/finance.js                 funções puras de cálculo (sem DOM): meses, totais, saldo acumulado
```

## Modelo de dados

- **profiles**: 1 linha por aluno — receita mensal padrão, mês de início (`start_month`), mês final do planejamento escolhido na etapa 3 (`plan_end_month`) e se já concluiu a configuração inicial. Requer a coluna `plan_end_month date` (veja abaixo).
- **categories**: os gastos que o aluno cadastrou, com nome e o valor mensal padrão (`monthly_estimate`) informado na etapa 2 — é esse valor que preenche a planilha inteira até o aluno editar um mês específico.
- **income_entries** / **expense_entries**: os valores realmente lançados em cada mês na planilha de projeção. Quando não existe lançamento para um mês, a planilha mostra a receita/estimativa padrão como sugestão (em cinza) — assim que o aluno confirma um valor, ele vira um lançamento de verdade daquele mês.
- **realized_expense_entries** / **realized_income_entries**: quanto o aluno realmente gastou em cada gasto e quanto realmente recebeu de receita, mês a mês — digitado à mão na aba "Realizada" (mesmo formato de `expense_entries`/`income_entries`, só que comparado contra o projetado em vez de substituí-lo). Sem lançamento, a célula mostra o valor projetado daquele mês como sugestão.
