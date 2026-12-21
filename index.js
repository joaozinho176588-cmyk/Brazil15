const express = require('express');
const { Pool } = require('pg');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

pool.query(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    username VARCHAR(30) UNIQUE NOT NULL,
    password VARCHAR(100) NOT NULL,
    robux INT DEFAULT 100,
    tix INT DEFAULT 10
  );
`).catch(err => console.error('Erro DB:', err));

const css2015 = `
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: Arial, sans-serif; }
  body { background-color: #e3e3e3; color: #343434; }
  .topbar { background-color: #0074bd; height: 42px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px; color: white; position: fixed; top: 0; width: 100%; z-index: 100; box-shadow: 0 1px 3px rgba(0,0,0,0.2); }
  .topbar-left { display: flex; align-items: center; gap: 18px; }
  .logo-2015 { font-size: 20px; font-weight: bold; color: white; text-decoration: none; }
  .nav-links { display: flex; gap: 14px; font-size: 14px; font-weight: bold; }
  .nav-links a { color: white; text-decoration: none; padding: 4px 8px; border-radius: 3px; }
  .currency-box { display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: bold; }
  .badge-robux { color: #a3ffac; }
  .badge-tix { color: #ffd97d; }
  .wrapper { display: flex; margin-top: 42px; min-height: calc(100vh - 42px); }
  .sidebar { width: 170px; background-color: #ffffff; border-right: 1px solid #d4d4d4; padding: 14px 10px; flex-shrink: 0; }
  .sidebar-user { font-weight: bold; font-size: 16px; padding-bottom: 10px; border-bottom: 1px solid #e3e3e3; margin-bottom: 10px; color: #191919; }
  .sidebar ul { list-style: none; }
  .sidebar li { margin-bottom: 6px; }
  .sidebar a { display: block; padding: 6px 8px; color: #343434; text-decoration: none; font-size: 14px; border-radius: 3px; }
  .content { flex: 1; padding: 20px; max-width: 1000px; }
  .section-title { font-size: 22px; font-weight: normal; margin-bottom: 14px; color: #191919; }
  .games-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 14px; }
  .game-card { background: white; border-radius: 3px; overflow: hidden; box-shadow: 0 1px 2px rgba(0,0,0,0.12); }
  .game-thumb { width: 100%; height: 140px; background: linear-gradient(135deg, #4b8bbe, #2b5b84); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 16px; text-align: center; padding: 10px; }
  .game-info { padding: 10px; }
  .game-title { font-size: 15px; font-weight: bold; color: #191919; margin-bottom: 4px; }
  .game-stats { font-size: 12px; color: #757575; margin-bottom: 8px; }
  .btn-play-2015 { width: 100%; background-color: #02b757; color: white; border: none; padding: 8px; font-size: 14px; font-weight: bold; border-radius: 3px; cursor: pointer; }
  .auth-container { max-width: 380px; margin: 70px auto; background: white; padding: 24px; border-radius: 3px; box-shadow: 0 1px 4px rgba(0,0,0,0.15); }
  .auth-container h2 { font-weight: normal; margin-bottom: 15px; text-align: center; }
  input { width: 100%; padding: 9px 10px; margin-bottom: 10px; border: 1px solid #b8b8b8; border-radius: 3px; font-size: 14px; }
  .btn-blue-2015 { width: 100%; background-color: #0074bd; color: white; border: none; padding: 9px; font-size: 15px; font-weight: bold; border-radius: 3px; cursor: pointer; }
  .alert { background: #fff3cd; color: #856404; padding: 8px 12px; border-radius: 3px; margin-bottom: 12px; font-size: 14px; }
  @media (max-width: 600px) { .sidebar { display: none; } }
`;

app.get('/', (req, res) => {
  const msg = req.query.msg || '';
  res.send(`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Brazil 2015</title>
      <style>${css2015}</style>
    </head>
    <body>
      <div class="topbar">
        <div class="topbar-left">
          <a href="/" class="logo-2015">BRAZIL 2015</a>
          <div class="nav-links"><a href="/">Jogos</a><a href="/">Catálogo</a><a href="/">Criar</a></div>
        </div>
      </div>
      <div class="auth-container">
        ${msg ? `<div class="alert">${msg}</div>` : ''}
        <h2>Entrar no Brazil 2015</h2>
        <form action="/login" method="POST">
          <input type="text" name="username" placeholder="Nome de usuário" required />
          <input type="password" name="password" placeholder="Senha" required />
          <button class="btn-blue-2015" type="submit">Entrar</button>
        </form>
        <hr style="margin: 18px 0; border: 0; border-top: 1px solid #e3e3e3;">
        <h2>Criar Nova Conta</h2>
        <form action="/registrar" method="POST">
          <input type="text" name="username" placeholder="Escolha um usuário" required />
          <input type="password" name="password" placeholder="Crie uma senha" required />
          <button class="btn-play-2015" type="submit">Cadastrar</button>
        </form>
      </div>
    </body>
    </html>
  `);
});

app.post('/registrar', async (req, res) => {
  const { username, password } = req.body;
  try {
    await pool.query('INSERT INTO usuarios (username, password) VALUES ($1, $2)', [username, password]);
    res.redirect('/?msg=Conta criada! Entre usando seus dados.');
  } catch (e) {
    res.redirect('/?msg=Erro: Nome de usuario ja existe.');
  }
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const result = await pool.query('SELECT * FROM usuarios WHERE username = $1 AND password = $2', [username, password]);
  if (result.rows.length > 0) {
    const user = result.rows[0];
    res.send(`
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Jogos - Brazil 2015</title>
        <style>${css2015}</style>
      </head>
      <body>
        <div class="topbar">
          <div class="topbar-left">
            <a href="#" class="logo-2015">BRAZIL 2015</a>
            <div class="nav-links"><a href="#">Jogos</a><a href="#">Catálogo</a><a href="#">Criar</a></div>
          </div>
          <div class="currency-box">
            <span class="badge-robux">R$ ${user.robux}</span>
            <span class="badge-tix">T$ ${user.tix || 10}</span>
          </div>
        </div>
        <div class="wrapper">
          <aside class="sidebar">
            <div class="sidebar-user">${user.username}</div>
            <ul>
              <li><a href="#">Início</a></li>
              <li><a href="#">Perfil</a></li>
              <li><a href="#">Amigos</a></li>
              <li><a href="#">Personagem</a></li>
              <li><a href="/">Sair</a></li>
            </ul>
          </aside>
          <main class="content">
            <h1 class="section-title">Jogos Populares</h1>
            <div class="games-grid">
              <div class="game-card">
                <div class="game-thumb">Crossroads</div>
                <div class="game-info">
                  <div class="game-title">Crossroads (2015)</div>
                  <div class="game-stats">Por ClassicGames • 12 jogando</div>
                  <button class="btn-play-2015" onclick="window.location.href='/Game/PlaceLauncher.ashx'">Jogar</button>
                </div>
              </div>
              <div class="game-card">
                <div class="game-thumb" style="background: linear-gradient(135deg, #2e7d32, #1b5e20);">Natural Disaster</div>
                <div class="game-info">
                  <div class="game-title">Natural Disaster Survival</div>
                  <div class="game-stats">Por Stickmasterluke • 28 jogando</div>
                  <button class="btn-play-2015" onclick="window.location.href='/Game/PlaceLauncher.ashx'">Jogar</button>
                </div>
              </div>
            </div>
          </main>
        </div>
      </body>
      </html>
    `);
  } else {
    res.redirect('/?msg=Usuario ou senha incorretos.');
  }
});

app.get('/Game/PlaceLauncher.ashx', (req, res) => {
  res.json({
    jobId: 'srv-2015-01',
    status: 2,
    joinScriptUrl: `${req.protocol}://${req.get('host')}/Game/Join.ashx`
  });
});

app.get('/Game/Join.ashx', (req, res) => {
  res.type('text/plain');
  res.send('-- Script Lua de conexao 2015');
});

app.listen(PORT, () => console.log(`Online na porta ${PORT}`));
