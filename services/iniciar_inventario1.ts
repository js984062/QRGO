import { SQLiteDatabase } from 'expo-sqlite';


  console.log(`iniciar inventario1 aaaaa`)

export const iniciarInventario = async (db: SQLiteDatabase): Promise<number> => {
  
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

//    await db.runAsync('DROP TABLE IF EXISTS inventario;');

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS inventario (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lote TEXT,
        referencia TEXT,
        kilos TEXT,
        item TEXT,
        bodega TEXT,
        zona TEXT,
        pasillo TEXT,

        lote1 TEXT,
        referencia1 TEXT,
        kilos1 TEXT,
        item1 TEXT,
        bodega1 TEXT,
        zona1 TEXT,
        pasillo1 TEXT,

        usuario TEXT,
        fecha TEXT,
        estatus TEXT,
        seccion TEXT
      );
    `);

    const numInventario = await db.getFirstAsync<{ contador: number }>(
  `SELECT contador FROM contador LIMIT 1;`,
);

    return numInventario?.contador ?? 0;

  } catch (error) {
    console.error("Error al iniciar inventario:", error);
    throw error;
  }
};