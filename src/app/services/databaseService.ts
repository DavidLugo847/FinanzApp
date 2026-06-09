import { Capacitor } from "@capacitor/core";

let DatabaseService: any;

const getDatabaseService = async () => {
  const platform = Capacitor.getPlatform();

  if (platform === "web") {
    const module = await import("./databaseService.web");
    return module.default;
  } else {
    const module = await import("./databaseService.native");
    return module.default;
  }
};

const servicePromise = getDatabaseService();

const DatabaseServiceProxy = {
  async initDatabase() {
    const service = await servicePromise;
    const result = await service.initDatabase();
    return result;
  },
  async executeQuery(sql: string, values?: any[]) {
    const service = await servicePromise;
    return service.executeQuery(sql, values);
  },
  async executeRun(sql: string, values?: any[]) {
    const service = await servicePromise;
    return service.executeRun(sql, values);
  },
  async getDb() {
    const service = await servicePromise;
    return service.getDb();
  },
  async closeDatabase() {
    const service = await servicePromise;
    return service.closeDatabase();
  },
};

export default DatabaseServiceProxy;
