(function () {
  "use strict";

  function showView(name) {
    ["loading", "setup", "offline", "auth", "onboarding", "sheet"].forEach(function (v) {
      var el = document.getElementById("view-" + v);
      if (el) el.hidden = v !== name;
    });
  }

  /* ============ tema ============ */
  var root = document.documentElement;
  var metaTheme = document.getElementById("meta-theme-color");
  function syncThemeColor() {
    if (!metaTheme) return;
    metaTheme.setAttribute("content", root.getAttribute("data-theme") === "dark" ? "#19191B" : "#F7F7FA");
  }
  var stored = null;
  try { stored = localStorage.getItem("tema"); } catch (err) { stored = null; }
  // sem tema escolhido, fica o claro (o data-theme do <html>), mesmo com o
  // sistema operacional no escuro
  if (stored === "dark" || stored === "light") {
    root.setAttribute("data-theme", stored);
  }
  syncThemeColor();
  document.getElementById("tema").addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    syncThemeColor();
    try { localStorage.setItem("tema", next); } catch (err) {}
  });

  /* ============ liquid glass: brilho que segue o ponteiro ============ */
  document.addEventListener("pointermove", function (e) {
    var el = e.target.closest && e.target.closest(".glass");
    if (!el) return;
    var r = el.getBoundingClientRect();
    el.style.setProperty("--gx", ((e.clientX - r.left) / r.width * 100) + "%");
    el.style.setProperty("--gy", ((e.clientY - r.top) / r.height * 100) + "%");
  });

  /* ============ configuração do Supabase ============ */
  if (!window.DB.isConfigured) {
    showView("setup");
    return;
  }

  // A biblioteca do login não carregou (sem internet, CDN fora do ar): avisa
  // em vez de ficar carregando pra sempre.
  if (window.DB.libMissing) {
    document.getElementById("offline-title").textContent = "Não deu para carregar o login";
    document.getElementById("offline-text").textContent = "Confira a sua conexão com a internet e tente de novo.";
    document.getElementById("btn-retry").addEventListener("click", function () { window.location.reload(); });
    showView("offline");
    return;
  }

  var db = window.DB.client;

  /* ============ roteamento por sessão ============ */
  // O link de recuperação já chega com sessão válida, então INITIAL_SESSION,
  // SIGNED_IN e o getSession() inicial mandariam direto pra planilha. Enquanto
  // a nova senha não for salva, qualquer rota cai na tela de troca de senha.
  var recovering = window.DB.isRecovery;

  // de quem é a tela que está aberta agora (null = ninguém, ou a tela de sem
  // conexão)
  var usuarioNaTela = null;
  // só a resposta da última consulta vale: ao abrir a página, o
  // onAuthStateChange e o getSession pedem a mesma coisa
  var consulta = 0;

  // A consulta falhou (sem internet, servidor fora do ar). Não é aluno novo:
  // abrir o cadastro inicial aqui faria ele preencher tudo de novo por cima da
  // planilha que já existe.
  function semConexao() {
    usuarioNaTela = null;
    window.TelaCheia.fechar();
    showView("offline");
  }
  function tentarDeNovo() {
    showView("loading");
    window.App.refresh();
  }

  function route(session) {
    var vez = ++consulta;
    if (recovering && session) {
      document.getElementById("userbox").hidden = true;
      showView("auth");
      window.AuthView.showRecovery();
      return;
    }
    usuarioNaTela = session ? session.user.id : null;
    if (!session) {
      window.TelaCheia.fechar();
      document.getElementById("userbox").hidden = true;
      window.AuthView.reset();
      showView("auth");
      return;
    }

    var metaName = session.user.user_metadata && session.user.user_metadata.full_name;
    document.getElementById("userbox-email").textContent = metaName || session.user.email;
    document.getElementById("userbox").hidden = false;

    db.from("profiles").select("*").eq("id", session.user.id).maybeSingle().then(function (res) {
      if (vez !== consulta) return;
      if (res.error) { semConexao(); return; }
      var profile = res.data;
      if (!metaName && profile && profile.full_name) {
        document.getElementById("userbox-email").textContent = profile.full_name;
      }
      if (!profile || !profile.onboarding_completed) {
        showView("onboarding");
        window.OnboardingView.show(session.user, profile, function () { route(session); });
        return;
      }
      showView("sheet");
      window.SheetView.show(session.user, profile, function () { if (vez === consulta) semConexao(); });
    }, function () { if (vez === consulta) semConexao(); });
  }

  db.auth.onAuthStateChange(function (event, session) {
    if (event === "PASSWORD_RECOVERY") recovering = true;
    if (event === "SIGNED_OUT") recovering = false;
    // TOKEN_REFRESHED dispara sozinho em segundo plano pra renovar a sessão,
    // sem o usuário fazer nada — se recarregássemos a planilha aqui, qualquer
    // valor ainda não salvo com sucesso (ex.: upsert que falhou) desaparecia
    // sozinho da tela minutos depois, sem nenhuma ação do usuário.
    if (event === "TOKEN_REFRESHED" || event === "USER_UPDATED") return;
    // o Supabase também repete SIGNED_IN toda vez que a aba volta a ficar
    // visível (no celular, é só ir em outro aplicativo e voltar). Não é login
    // novo: redesenhar aqui apagaria o que o aluno está preenchendo.
    if (event === "SIGNED_IN" && session && session.user.id === usuarioNaTela) return;
    route(session);
  });

  document.getElementById("btn-logout").addEventListener("click", function () {
    db.auth.signOut();
  });

  document.getElementById("btn-retry").addEventListener("click", tentarDeNovo);
  // a internet voltou: abre sozinho, sem precisar do botão
  window.addEventListener("online", function () {
    if (!document.getElementById("view-offline").hidden) tentarDeNovo();
  });

  window.App = {
    refresh: function () { db.auth.getSession().then(function (res) { route(res.data.session); }); },
    finishRecovery: function () { recovering = false; window.App.refresh(); }
  };

  window.AuthView.mount();
  window.OnboardingView.mount();
  window.SheetView.mount();

  if (window.DB.linkError) window.AuthView.showLinkError(window.DB.linkError);

  showView("loading");
  db.auth.getSession().then(function (res) { route(res.data.session); });
})();
