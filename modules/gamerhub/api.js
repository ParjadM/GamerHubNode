const https = require('https');

//Environment variables for API keys
const RAWG_API_KEY = process.env.VITE_RAWG_API_KEY;
const TWITCH_CLIENT_ID = process.env.VITE_TWITCH_CLIENT_ID;
const TWITCH_CLIENT_SECRET = process.env.VITE_TWITCH_CLIENT_SECRET;
let twitchToken = null;

//Helper function to make HTTPS requests
const httpsRequest = (options) => {
    //Return a promise that resolves with the response data
    return new Promise((resolve, reject) => {
        const req = https.request(options, (res) => {
            let body = [];
            res.on('data', (chunk) => body.push(chunk));
            res.on('end', () => {
                resolve(JSON.parse(Buffer.concat(body).toString()));
            });
        });
        //Handle request errors
        req.on('error', (e) => reject(e));
        req.end();
    });
};

//API functions
async function getTopGames() {
    //Function to get top 15 games from RAWG API
    const options = {
        hostname: 'api.rawg.io',
        path: `/api/games?key=${RAWG_API_KEY}&page_size=15`,
        method: 'GET',
        headers: { 'User-Agent': 'GamerHubApp/1.0' }
    };
    //Make the HTTPS request and return the response data
    return await httpsRequest(options);
}
//Function to get Twitch stream for a specific game
async function getTwitchToken() {
    if (twitchToken) return twitchToken;
    const options = {
        hostname: 'id.twitch.tv',
        path: `/oauth2/token?client_id=${TWITCH_CLIENT_ID}&client_secret=${TWITCH_CLIENT_SECRET}&grant_type=client_credentials`,
        method: 'POST',
        headers: { 'User-Agent': 'GamerHubApp/1.0' }
    };
    //Make the HTTPS request to get the token
    const data = await httpsRequest(options);
    twitchToken = data.access_token;
    return twitchToken;
}

//Function to get Twitch stream for a specific game
async function getTwitchStream(gameName) {
    const token = await getTwitchToken();
    if (!token) throw new Error("Could not get Twitch Token");

    const gameOptions = {
        hostname: 'api.twitch.tv',
        path: `/helix/games?name=${encodeURIComponent(gameName)}`,
        method: 'GET',
        headers: { 'Client-ID': TWITCH_CLIENT_ID, 'Authorization': `Bearer ${token}`, 'User-Agent': 'GamerHubApp/1.0' }
    };
    
    const gameData = await httpsRequest(gameOptions);
    if (!gameData.data || gameData.data.length === 0) return null;

    const gameId = gameData.data[0].id;

    const streamOptions = {

        hostname: 'api.twitch.tv',
        path: `/helix/streams?game_id=${gameId}&first=1`,
        method: 'GET',
        headers: { 
            'Client-ID': TWITCH_CLIENT_ID, 
            'Authorization': `Bearer ${token}`, 
            'User-Agent': 'GamerHubApp/1.0' 
        }

    };
    const streamData = await httpsRequest(streamOptions);
        
    if (streamData.data && streamData.data.length > 0) {

        const firstStream = streamData.data[0];
        return firstStream;

    } else {
        return null;
    }
}





module.exports = {
    getTopGames,
    getTwitchStream
};