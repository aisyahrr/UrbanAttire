// The Supabase library has been removed.
// The code below provides a compatibility layer for the existing 
// Supabase-dependent components to interact with your local SQLite backend.

const BASE_URL = "/api";
const getToken = () => localStorage.getItem("urban_token");

class QueryBuilder {
  table: string;
  query: any;

  constructor(table: string) {
    this.table = table;
    this.query = { eq: {}, in: {}, order: null, limit: null, single: false };
  }

  eq(col: string, val: any): this {
    this.query.eq[col] = val;
    return this;
  }

  in(col: string, vals: any[]): this {
    this.query.in[col] = vals;
    return this;
  }

  order(col: string, opts?: any): this {
    this.query.order = `${col}.${opts?.ascending === false ? 'desc' : 'asc'}`;
    return this;
  }

  limit(n: number): this {
    this.query.limit = n;
    return this;
  }

  select(_str?: string): this {
    return this;
  }

  async insert(payload: any): Promise<any> {
    const res = await fetch(`${BASE_URL}/rest/${this.table}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify(payload)
    });
    return await res.json();
  }

  async upsert(payload: any, _opts?: any): Promise<any> {
    const res = await fetch(`${BASE_URL}/rest/${this.table}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify(payload)
    });
    return await res.json();
  }

  async update(payload: any): Promise<any> {
    const search = new URLSearchParams();
    if (Object.keys(this.query.eq).length) search.set("eq", JSON.stringify(this.query.eq));
    const res = await fetch(`${BASE_URL}/rest/${this.table}?${search.toString()}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify(payload)
    });
    return await res.json();
  }

  async delete(): Promise<any> {
    const search = new URLSearchParams();
    if (Object.keys(this.query.eq).length) search.set("eq", JSON.stringify(this.query.eq));
    const res = await fetch(`${BASE_URL}/rest/${this.table}?${search.toString()}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    return await res.json();
  }

  async single<T = any>(_generic?: any): Promise<any> {
    this.query.single = true;
    return await this.exec();
  }

  async exec(): Promise<any> {
    const search = new URLSearchParams();
    if (Object.keys(this.query.eq).length) search.set("eq", JSON.stringify(this.query.eq));
    if (Object.keys(this.query.in).length) search.set("in", JSON.stringify(this.query.in));
    if (this.query.order) search.set("order", this.query.order);
    if (this.query.limit) search.set("limit", String(this.query.limit));
    if (this.query.single) search.set("single", "1");
    
    const res = await fetch(`${BASE_URL}/rest/${this.table}?${search.toString()}`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    return await res.json();
  }

  then(resolve: any, reject: any): any {
    return this.exec().then(resolve, reject);
  }
}

export const supabase: any = {
  auth: {
    getUser: async () => {
      const token = getToken();
      if (!token) return { data: { user: null }, error: null };
      const res = await fetch(`${BASE_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
      return await res.json();
    },
    signInWithPassword: async (credentials: any) => {
      const res = await fetch(`${BASE_URL}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(credentials) });
      const json = await res.json();
      if (json.data) {
        localStorage.setItem("urban_token", json.data.session.access_token);
        window.dispatchEvent(new Event("urban-auth-change"));
      }
      return json;
    },
    signUp: async (credentials: any) => {
      const res = await fetch(`${BASE_URL}/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(credentials) });
      const json = await res.json();
      if (json.data) {
        localStorage.setItem("urban_token", json.data.session.access_token);
        window.dispatchEvent(new Event("urban-auth-change"));
      }
      return json;
    },
    signOut: async () => {
      localStorage.removeItem("urban_token");
      window.dispatchEvent(new Event("urban-auth-change"));
      return { error: null };
    },
    onAuthStateChange: (cb: any) => {
      window.addEventListener("urban-auth-change", cb);
      return { data: { subscription: { unsubscribe: () => window.removeEventListener("urban-auth-change", cb) } } };
    }
  },
  from: (table: string) => {
    return new QueryBuilder(table);
  },
  storage: {
    from: (bucket: string) => ({
      upload: async (path: string, file: File, _opts?: any) => {
        const dataUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(file);
        });
        const res = await fetch(`${BASE_URL}/storage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
          body: JSON.stringify({ bucket, path, dataUrl })
        });
        return await res.json();
      },
      getPublicUrl: (path: string) => ({ data: { publicUrl: `${window.location.origin}${BASE_URL}/storage/${bucket}/${path}` } })
    })
  }
};
