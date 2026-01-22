const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const util = require('util');

const execPromise = util.promisify(exec);

const app = express();
app.use(cors());
app.use(express.static('public'));

app.get('/api/server', async (req, res) => {
  try {
    const pythonScript = `
import a2s
import json

ADDRESS = ("45.235.98.240", 27070)

try:
    info = a2s.info(ADDRESS)
    players = a2s.players(ADDRESS)
    
    data = {
        "name": info.server_name,
        "map": info.map_name,
        "players": info.player_count,
        "maxPlayers": info.max_players,
        "gameMode": info.game,
        "playerList": [
            {
                "name": p.name,
                "score": p.score,
                "duration": int(p.duration / 60)
            } for p in players
        ]
    }
    print(json.dumps(data))
except Exception as e:
    print(json.dumps({"error": str(e)}))
`;
    
    const { stdout } = await execPromise(`python3 -c '${pythonScript}'`);
    const data = JSON.parse(stdout);
    
    if (data.error) {
      throw new Error(data.error);
    }
    
    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`API corriendo en http://localhost:${PORT}`);
});
