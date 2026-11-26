import { SQLiteDatabase } from 'expo-sqlite';

export const iniciarListado = async (db: SQLiteDatabase): Promise<number> => {

  
  try {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS contador_listado (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        contador_listado INTEGER
      );
    `);
      console.log(`iniciar listado`)

    const inicio = await db.getFirstAsync<{
      contador_listado: number;
    }>(
      `SELECT * from contador_listado ;`,
    );

    if (!inicio) { //si esta vacio inserta, solo la primera vez
      await db.runAsync(
        `INSERT INTO contador_listado (contador_listado) VALUES (1)`,
      );
    }

//    await db.runAsync('DROP TABLE IF EXISTS listado;');

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS listado (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lote TEXT,
        kilos TEXT,
        referencia TEXT,
        item TEXT,
        papel TEXT,
        tipo TEXT,
        area TEXT,
        zona TEXT,
        pasillo TEXT,
        transporte TEXT,
        caja TEXT,
        destino TEXT,
        fecha TEXT,
        usuario TEXT,
        listado TEXT
      );
    `);

    const numListado = await db.getFirstAsync<{ contador_listado: number }>(
  `SELECT contador_listado FROM contador_listado order by contador_listado desc LIMIT 1 ;`,
);
      console.log(`tabla listado creada`);
    return numListado?.contador_listado ?? 0;

  } catch (error) {
    console.error("Error al iniciar listado:", error);
    throw error;
  }
};