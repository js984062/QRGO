import { SQLiteDatabase } from 'expo-sqlite';


export const iniciarInventario = async (db: SQLiteDatabase): Promise<number> => {
        console.log(`iniciando inventario 1`)
  try {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS contador_inventario (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        contador_inventario INTEGER
      );
    `);

    const inicio = await db.getFirstAsync<{
      contador: number;
    }>(
      `SELECT * from contador_inventario ;`,
    );

    if (!inicio) { //si esta vacio inserta, solo la primera vez
      await db.runAsync(
        `INSERT INTO contador_inventario (contador_inventario) VALUES (1)`,
      );
    }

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
  `SELECT contador_inventario FROM contador_inventario LIMIT 1;`,
);
      console.log(`tabla de inventario creada`)
    return numInventario?.contador ?? 0;

  } catch (error) {
    console.error("Error al iniciar inventario:", error);
    throw error;
  }
};