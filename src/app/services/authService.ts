import databaseService from "./databaseService";
import { User } from "../models/User";

class AuthService {
  private currentUser: User | null = null;

  async register(
    nombre: string,
    correo: string,
    password: string,
  ): Promise<{ success: boolean; message: string }> {
    try {
      const checkSql = "SELECT * FROM usuarios WHERE correo = ?";
      const existingUser = await databaseService.executeQuery(checkSql, [
        correo,
      ]);

      if (existingUser.values && existingUser.values.length > 0) {
        return { success: false, message: "El correo ya está registrado" };
      }

      const sql =
        "INSERT INTO usuarios (nombre, correo, password) VALUES (?, ?, ?)";
      const result = await databaseService.executeRun(sql, [
        nombre,
        correo,
        password,
      ]);

      const insertExitoso =
        result.success === true ||
        (result.changes && result.changes.changes > 0) ||
        (result.changes &&
          typeof result.changes === "number" &&
          result.changes > 0);

      if (insertExitoso) {
        const newUserResult = await databaseService.executeQuery(checkSql, [
          correo,
        ]);
        if (newUserResult.values && newUserResult.values.length > 0) {
          this.currentUser = newUserResult.values[0] as User;

          localStorage.setItem(
            "currentUser",
            JSON.stringify({
              id: this.currentUser.id,
              nombre: this.currentUser.nombre,
              correo: this.currentUser.correo,
            }),
          );
        }

        return { success: true, message: "Usuario registrado exitosamente" };
      }

      return { success: false, message: "Error al registrar usuario" };
    } catch (error) {
      console.error("Error en registro:", error);
      return { success: false, message: "Error en el registro" };
    }
  }

  async login(
    correo: string,
    password: string,
  ): Promise<{ success: boolean; message: string }> {
    try {
      const sql = "SELECT * FROM usuarios WHERE correo = ? AND password = ?";
      const result = await databaseService.executeQuery(sql, [
        correo,
        password,
      ]);

      if (result.values && result.values.length > 0) {
        const user = result.values[0] as User;

        this.currentUser = user;
        localStorage.setItem(
          "currentUser",
          JSON.stringify({
            id: user.id,
            nombre: user.nombre,
            correo: user.correo,
          }),
        );

        window.dispatchEvent(new Event("storage"));

        return { success: true, message: "Inicio de sesión exitoso" };
      }

      return { success: false, message: "Correo o contraseña incorrectos" };
    } catch (error) {
      console.error("Error en login:", error);
      return { success: false, message: "Error al iniciar sesión" };
    }
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem("currentUser");
    window.dispatchEvent(new Event("storage"));
  }

  getCurrentUser(): User | null {
    if (this.currentUser) return this.currentUser;

    const savedUser = localStorage.getItem("currentUser");
    if (savedUser) {
      this.currentUser = JSON.parse(savedUser);
      return this.currentUser;
    }
    return null;
  }

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }
}

export default new AuthService();
