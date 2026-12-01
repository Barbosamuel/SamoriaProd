import dominios from "../dominios.json";
import { criarRoteador } from "./roteador.js";

export default { fetch: criarRoteador(dominios) };
