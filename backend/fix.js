import bcrypt from 'bcrypt';
import { Doctor } from './src/models/index.js';

async function run() {
    try {
        const hash = await bcrypt.hash('password123', 10);
        await Doctor.update({ password: hash }, { where: {} });
        console.log('Done resetting internal doctor passwords.');
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

run();
