const { Pool } = require("pg");

const format = require('pg-format');

const pool = new Pool({
    user: "postgres",
    host: "localhost",
    password: "postgres",
    database: "joyas", 
    port: 5432,
    allowExitOnIdle: true
});


/* b. Reciba en la query string los parámetros :
        i. limits: Limita la cantidad de joyas a devolver por página.
        ii. page: Define la página.
        iii. order_by: Ordena las joyas según el valor de este parámetro, ejemplo: stock_ASC. */

 const obtenerJoyas = async ({ limits = 10, order_by = "id_ASC", page = 1}) => {
    const [campo, direccion] = order_by.split("_");
    const offset = Math.abs((page - 1) * limits);
    const formattedQuery = format('SELECT * FROM inventario order by %s %s LIMIT %s OFFSET %s', campo, direccion, limits, offset);

    const { rows: joyas, rowCount } = await pool.query(formattedQuery);

    if (rowCount === 0) {
        throw { code: 404, message: "Error al obtener las joyas en la base de datos." };
    }
    return joyas;
 }

/* 2. Crear una ruta GET /joyas/filtros que reciba los siguientes parámetros en la query
string: (3.5 puntos)
a. precio_max: Filtrar las joyas con un precio mayor al valor recibido
b. precio_min: Filtrar las joyas con un precio menor al valor recibido.
c. categoria: Filtrar las joyas por la categoría
d. metal: Filtrar las joyas por la categoría 

5. Usar las consultas parametrizadas para evitar el SQL Injection en la consulta a la
base de datos relacionada con la ruta GET /joyas/filtros (1 puntos)

*/

const obtenerJoyasPorFiltros = async ({ precio_max, precio_min, categoria, metal }) => {
    let filtros = [];
    const values = [];
    const agregarFiltro = (campo, comparador, valor) => {
    values.push(valor);
        const { length } = filtros;
        filtros.push(`${campo} ${comparador} $${length + 1}`);
    }
    if (precio_max) agregarFiltro('precio', '<=', precio_max);
    if (precio_min) agregarFiltro('precio', '>=', precio_min);
    if (categoria) agregarFiltro('categoria', '=', categoria);
    if (metal) agregarFiltro('metal', '=', metal);

    let consulta = "SELECT * FROM inventario";
    if (filtros.length > 0) {
        filtros = filtros.join(" AND ");
        consulta += ` WHERE ${filtros}`;
    }
    const { rows: joyas, rowCount } = await pool.query(consulta, values);
    if (rowCount === 0) {
        throw { code: 404, message: "Error al obtener las joyas en la base de datos." };
    }
    return joyas;
};

//HATEOAS
const prepararHATEOAS = (joyas) => {
    const results = joyas.map((m) => {
        return {
            name: m.nombre,
            href: `/joyas/joya/${m.id}`,
        }
    })
    const total = joyas.length
    const HATEOAS = {
        total,
        results
    }
    return HATEOAS
};  

module.exports = {obtenerJoyas, obtenerJoyasPorFiltros, prepararHATEOAS};