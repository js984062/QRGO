import { SQLiteDatabase } from 'expo-sqlite';

export const iniciarListado = async (db: SQLiteDatabase): Promise<number> => {
  try {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS contador_listados (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fecha_creacion TEXT
      );
    `);

  await db.runAsync('DROP TABLE IF EXISTS listado;');


    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS listado (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lote TEXT,
        kilos TEXT,
        referencia TEXT,
        item TEXT,
        tipo TEXT,
        area TEXT,
        zona TEXT,
        pasillo TEXT,
        transporte TEXT,
        caja TEXT,
        papel TEXT,
        destino TEXT,
        fecha TEXT,
        usuario TEXT
      );
    `);

    const fecha = new Date().toISOString();

    const result = await db.runAsync(
      `INSERT INTO contador_listados (fecha_creacion) VALUES (?)`,
      [fecha]
    ); //siempre que se inicia un listado se inserta un elemento

    const numListado = result.lastInsertRowId; //num listado siempre sera un numero que aumente

    console.log(`Nuevo listado iniciado con el numero #${numListado}`);
    return numListado;

  } catch (error) {
    console.error("Error al iniciar las tablas del listado:", error);
    throw error;
  }
};