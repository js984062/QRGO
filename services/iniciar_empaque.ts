import { SQLiteDatabase } from 'expo-sqlite';

export const iniciarEmpaque = async (db: SQLiteDatabase): Promise<number> => {
  try {
    console.log(`iniciar empaque`)
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS contador_empaque (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        contador_empaque INTEGER
      );
    `);

    const inicio = await db.getFirstAsync<{
      contador_empaque: number;
    }>(
      `SELECT * from contador_empaque ;`,
    );

    if (!inicio) { //si esta vacio inserta, solo la primera vez
      await db.runAsync(
        `INSERT INTO contador_empaque (contador_empaque) VALUES (1)`,
      );
    }

//    await db.runAsync('DROP TABLE IF EXISTS empaque;');

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS empaque (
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
        empaque TEXT
      );
    `);

    const numEmpaque = await db.getFirstAsync<{ contador_empaque: number }>(
  `SELECT contador_empaque FROM contador_empaque LIMIT 1;`,
);
    console.log(`Empaque iniciado`);
    console.log(`num de empaque ${numEmpaque}`);
    return numEmpaque?.contador_empaque ?? 0;

  } catch (error) {
    console.error("Error al iniciar empaque:", error);
    throw error;
  }
};