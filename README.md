# MotorTools

Explorador educativo de motocicletas y motores de cuatro tiempos en 3D. Permite recorrer los conjuntos de la moto, observar el funcionamiento del motor, seguir una guía de cambio de aceite y practicar los mandos del embrague y la caja de cambios.

## Ejecutar en local

Requiere Node.js y npm.

```sh
npm ci
npm run dev
```

Para generar la versión de producción:

```sh
npm run build
```

La salida se guarda en `dist/`.

## Tecnologías

JavaScript con módulos, Three.js, Vite, HTML y CSS. Los componentes de la interfaz se encuentran en `src/components/`, la geometría y las animaciones del motor en `src/engine/` y las fichas de piezas en `src/content/`.

Es una simulación educativa; las representaciones y los ejercicios no sustituyen el manual de servicio de una motocicleta.
