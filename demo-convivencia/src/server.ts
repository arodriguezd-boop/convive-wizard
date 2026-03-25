import app from './app';
import { env } from './config/env';

app.listen(env.PORT, () => {
  console.log(`Servidor de Convivencia Escolar corriendo en el puerto ${env.PORT}`);
});