require('dotenv').config();
const express = require('express');
const path = require('path');
const gamerHubAPI = require('./modules/gamerhub/api.js');

const app = express();
const port = 3000;

//Pug as the view engine
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));

//home page route
app.get('/', async (req, res) => {
    const gamesData = await gamerHubAPI.getTopGames();

    res.render('index', { title: "Gamer Hub", games: gamesData.results || [] });
});

//API route to get Twitch stream for a specific game
app.get('/api/stream/:gameName', async (req, res) => {

    const stream = await gamerHubAPI.getTwitchStream(req.params.gameName);
    res.json(stream);
});

//API route to get top games

app.listen(port, () => {
    console.log("Server is running on http://localhost:" + port);
});