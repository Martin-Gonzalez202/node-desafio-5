const express = require('express')
const app = express()
const { obtenerJoyas, obtenerJoyasPorFiltros, prepararHATEOAS } = require('./consultas');

app.listen(3000, console.log('Server ON'));

app.use(express.json());

/* 3. Implementar middlewares para generar informes o reportes de alguna actividad o
evento específico que ocurra en cada una de las rutas.
 */
const reportarConsulta = async (req, res, next) => {
    const parametros = req.query;
    const url = req.url;
    console.log(`
        Hoy ${new Date()}
        Se ha recibido una consulta en la ruta ${url} con los parámetros:
        `, parametros);
    next();
};

/*
1. Crear una ruta GET /joyas que:
    a. Devuelva la estructura HATEOAS de todas las joyas almacenadas en la base de datos. 
    b. Reciba en la query string los parámetros :
        i. limits: Limita la cantidad de joyas a devolver por página.
        ii. page: Define la página.
        iii. order_by: Ordena las joyas según el valor de este parámetro, ejemplo: stock_ASC.
*/

app.get("/joyas",reportarConsulta, async (req, res) => {
    try{
        const queryStrings = req.query;
        const joyas = await obtenerJoyas(queryStrings);
        const HATEOAS = await prepararHATEOAS(joyas);
        res.json(HATEOAS);
    } catch {
        res.status(500).send("Ocurrió un problema interno al obtener el listado de joyas." );
    }
}); 

/* 2. Crear una ruta GET /joyas/filtros que reciba los siguientes parámetros en la query
string: (3.5 puntos)
a. precio_max: Filtrar las joyas con un precio mayor al valor recibido
b. precio_min: Filtrar las joyas con un precio menor al valor recibido.
c. categoria: Filtrar las joyas por la categoría
d. metal: Filtrar las joyas por la categoría */

app.get('/joyas/filtros',reportarConsulta, async (req, res) => {
    try {
        const queryStrings = req.query;
        const joyas = await obtenerJoyasPorFiltros(queryStrings);
        res.json(joyas);
    } catch {
        res.status(500).send("Ocurrió un problema interno al intentar filtrar las joyas." );
    }
});


/* app.get("*", (req, res) => {
res.status(404).send("Esta ruta no existe");
}); */

app.use((req, res) => {
    res.status(404).send("Esta ruta no existe");
});