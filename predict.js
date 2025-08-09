// api/predict.js
// Simple serverless endpoint implementing the same heuristic as the client.
// Deploy on Vercel (or any serverless env that supports Node.js).
module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
    const {home, away, date} = req.body || {};
    if(!home || !away) return res.status(400).send('home and away required');

    // Simple in-memory sample "database" of team aggregates.
    // In production replace this with real historical data (DB or API).
    const SAMPLE = {
      AlAhly: {avg_scored:1.6, avg_conceded:0.7, avg_y:1.4, avg_corners:6.0},
      Zamalek: {avg_scored:1.2, avg_conceded:0.9, avg_y:1.3, avg_corners:5.0},
      Pyramids: {avg_scored:1.3, avg_conceded:1.0, avg_y:1.2, avg_corners:4.8},
      default: {avg_scored:0.95, avg_conceded:1.1, avg_y:1.3, avg_corners:4.0}
    };

    const homeAgg = SAMPLE[home] || SAMPLE['default'];
    const awayAgg = SAMPLE[away] || SAMPLE['default'];

    function softmax(arr){
      const max = Math.max(...arr);
      const exps = arr.map(x=>Math.exp(x-max));
      const sum = exps.reduce((s,v)=>s+v,0);
      return exps.map(e=>e/sum);
    }
    const homeScore = (homeAgg.avg_scored - awayAgg.avg_conceded) + 0.15;
    const awayScore = (awayAgg.avg_scored - homeAgg.avg_conceded);
    const drawBias = 0.1;
    const probs = softmax([awayScore, drawBias, homeScore]);
    const probMap = { "فوز الضيف": probs[0], "تعادل": probs[1], "فوز المضيف": probs[2] };

    const expectedYTotal = homeAgg.avg_y + awayAgg.avg_y;
    const expectedCTotal = homeAgg.avg_corners + awayAgg.avg_corners;
    const h1_ratio = 0.45, h2_ratio = 0.55;
    const y_h1 = expectedYTotal * h1_ratio;
    const y_h2 = expectedYTotal * h2_ratio;
    const c_h1 = expectedCTotal * h1_ratio;
    const c_h2 = expectedCTotal * h2_ratio;
    const y_home_share = homeAgg.avg_y / (homeAgg.avg_y + awayAgg.avg_y || 1);
    const c_home_share = homeAgg.avg_corners / (homeAgg.avg_corners + awayAgg.avg_corners || 1);

    const out = {
      probabilities: probMap,
      y_h1_total: y_h1, y_h2_total: y_h2,
      c_h1_total: c_h1, c_h2_total: c_h2,
      y_h1_home: y_h1 * y_home_share, y_h1_away: y_h1 * (1-y_home_share),
      y_h2_home: y_h2 * y_home_share, y_h2_away: y_h2 * (1-y_home_share),
      c_h1_home: c_h1 * c_home_share, c_h1_away: c_h1 * (1-c_home_share),
      c_h2_home: c_h2 * c_home_share, c_h2_away: c_h2 * (1-c_home_share),
      meta: {homeAgg, awayAgg}
    };

    res.setHeader('Content-Type','application/json');
    return res.status(200).send(JSON.stringify(out));
  } catch (err) {
    console.error(err);
    return res.status(500).send('Server error');
  }
};
