import { SQLiteDatabase } from 'expo-sqlite';

  console.log(`iniciar listado`)

export const iniciarListado = async (db: SQLiteDatabase): Promise<number> => {

  
  try {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS contador (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        contador INTEGER
      );
    `);

    const inicio = await db.getFirstAsync<{
      contador: number;
    }>(
      `SELECT * from contador ;`,
    );

    if (!inicio) { //si esta vacio inserta, solo la primera vez
      await db.runAsync(
        `INSERT INTO contador (contador) VALUES (1)`,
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
        tipo TEXT,
        area TEXT,
        zona TEXT,
        pasillo TEXT,
        transporte TEXT,
        caja TEXT,
        papel TEXT,
        destino TEXT,
        fecha TEXT,
        usuario TEXT,
        listado TEXT
      );
    `);

    const numListado = await db.getFirstAsync<{ contador: number }>(
  `SELECT contador FROM contador LIMIT 1;`,
);

    return numListado?.contador ?? 0;

  } catch (error) {
    console.error("Error al iniciar listado:", error);
    throw error;
  }
};