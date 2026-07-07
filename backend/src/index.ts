import 'dotenv/config';
import app from './app';

const PORT = Number(process.env.PORT) || 4000;

app.listen(PORT, () => {
  console.log(`\n🧬 AspectBioForge API running on http://localhost:${PORT}`);
  console.log(`   Network  : ${process.env.STELLAR_NETWORK ?? 'testnet'}`);
  console.log(`   RPC URL  : ${process.env.STELLAR_RPC_URL}`);
});
