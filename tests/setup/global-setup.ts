import { encerrarAmbiente, prepararAmbiente } from "../helpers/estado";

/**
 * Antes de tudo: valida os 5 usuários de teste, fotografa o estado original e
 * deixa as barbearias de teste "em dia". No fim: apaga o que os testes criaram
 * e devolve tudo ao estado original.
 */
export async function setup() {
  await prepararAmbiente();
}

export async function teardown() {
  await encerrarAmbiente();
}
