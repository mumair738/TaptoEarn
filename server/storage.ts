import { type Claim } from "@shared/schema";
import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'db.json');

interface ClaimDatabase {
  [farcasterId: string]: {
    date: string;
    count: number;
  };
}

export interface IStorage {
  getClaim(farcasterId: string): Promise<Claim | undefined>;
  updateClaim(farcasterId: string, date: string, count: number): Promise<void>;
  resetDailyClaims(farcasterId: string, date: string): Promise<void>;
}

export class JSONStorage implements IStorage {
  private loadDB(): ClaimDatabase {
    try {
      if (!fs.existsSync(DB_FILE)) {
        fs.writeFileSync(DB_FILE, JSON.stringify({}), 'utf-8');
        return {};
      }
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(content);
    } catch (error) {
      console.error('Error loading database:', error);
      return {};
    }
  }

  private saveDB(db: ClaimDatabase): void {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
    } catch (error) {
      console.error('Error saving database:', error);
    }
  }

  async getClaim(farcasterId: string): Promise<Claim | undefined> {
    const db = this.loadDB();
    if (!db[farcasterId]) {
      return undefined;
    }
    return {
      farcasterId,
      date: db[farcasterId].date,
      count: db[farcasterId].count,
    };
  }

  async updateClaim(farcasterId: string, date: string, count: number): Promise<void> {
    const db = this.loadDB();
    if (!db[farcasterId]) {
      db[farcasterId] = { date, count: 0 };
    }
    db[farcasterId].date = date;
    db[farcasterId].count = count;
    this.saveDB(db);
  }

  async resetDailyClaims(farcasterId: string, date: string): Promise<void> {
    const db = this.loadDB();
    if (!db[farcasterId]) {
      db[farcasterId] = { date, count: 0 };
    } else {
      db[farcasterId].date = date;
      db[farcasterId].count = 0;
    }
    this.saveDB(db);
  }
}

export const storage = new JSONStorage();
