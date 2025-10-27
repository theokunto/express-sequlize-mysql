require('dotenv').config();
const express = require('express');
const { sequelize } = require('./models');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
sequelize.authenticate()
    .then(() => {
        console.log('✅ Koneksi ke database berhasil.');
        return sequelize.sync();
    })
    .then(() => console.log('✅ Sinkronisasi model berhasil.'))
    .catch(err => console.error('❌ Error koneksi:', err));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running di http://localhost:${PORT}`));
