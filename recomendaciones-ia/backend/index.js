const dns = require('dns');

dns.setServers([
    '8.8.8.8',
    '8.8.4.4'
]);

const express = require('express');
const axios = require('axios');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const peliculasRouter = require('./routes/peliculas');

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 4000;

// Verificar que las variables del .env estén cargadas
console.log("Mongo URI cargada:", process.env.MONGO_URI ? "Sí" : "No");
console.log("OpenRouter Key cargada:", process.env.OPENROUTER_API_KEY ? "Sí" : "No");


// Conexión MongoDB
mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
    family: 4
})
.then(() => {
    console.log("✅ MongoDB conectado");
})
.catch((err) => {
    console.log("❌ Error al conectar a MongoDB:");
    console.log(err.message);
});


// Rutas películas
app.use('/api/peliculas', peliculasRouter);


// Endpoint recomendaciones IA
app.post('/api/recomendaciones', async (req, res) => {

    const { prompt } = req.body;

    try {

        const response = await axios.post(
            'https://openrouter.ai/api/v1/chat/completions',
            {
                model: 'openrouter/free',
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ]
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                    'HTTP-Referer': 'http://localhost:3000',
                    'X-Title': 'CECYFLIX',
                    'Content-Type': 'application/json'
                }
            }
        );


        const recomendacion =
            response.data.choices[0].message.content;


        res.json({
            recomendacion
        });


    } catch (error) {

        console.error(
            "Error en la API:",
            error.response?.data || error.message
        );


        res.status(500).json({
            error: "Error en el servidor proxy"
        });

    }

});


// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Backend corriendo en http://localhost:${PORT}`);
});