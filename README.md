# Pruebas Unitarias con Jest

## Descripcion

Este proyecto tiene como objetivo implementar y comprender el uso de pruebas unitarias en JavaScript utilizando Jest. Se enfoca en validar el correcto funcionamiento de funciones relacionadas con la gestion de citas, asegurando la calidad del codigo mediante pruebas automatizadas.

## Objetivo

Aplicar pruebas unitarias para verificar el comportamiento del software, detectar errores y garantizar que las funcionalidades cumplan con los resultados esperados.

## Tecnologias utilizadas

- JavaScript
- Node.js
- Jest

## Instalacion

- Clonar el repositorio desde GitHub.
- Acceder a la carpeta del proyecto.
- Instalar las dependencias utilizando el comando npm install.

## Ejecucion de pruebas

- Para ejecutar las pruebas unitarias se debe utilizar el comando npm test.

## Pruebas de software

En este proyecto se implementan pruebas unitarias utilizando Jest, un framework que permite validar funciones de forma automatica.

Se evaluaron principalmente las funciones encargadas de la validacion y creacion de citas:

- Validacion de datos de citas (funcion validarCita)
- Creacion de citas (funcion crearCita)

Las pruebas incluyen diferentes tipos de casos:

- Casos positivos con datos validos
- Casos negativos con datos incorrectos o incompletos
- Casos limite para verificar el comportamiento en valores extremos

## Resultados de pruebas

Se ejecutaron 29 pruebas unitarias, todas aprobadas correctamente.

Estos resultados permiten concluir que:

- Las validaciones funcionan de manera adecuada
- El sistema maneja correctamente datos invalidos
- Se contemplan escenarios limite dentro de las pruebas
- Las funciones responden de acuerdo con lo esperado

## Estructura del proyecto

- citasService.js: contiene la logica principal del sistema
- citasService.test.js: contiene las pruebas unitarias
- server.js: configuracion del servidor
- package.json: configuracion del proyecto y dependencias

## Autores

- Harbey Alexander Camaron Diaz
- Jerson Moncada Foronda
- Thomas Suaza Gil
- Michell Trujillo Gonzalez

## Conclusion

El uso de pruebas unitarias permite mejorar la calidad del software, facilitar el mantenimiento del codigo y prevenir errores en etapas tempranas del desarrollo. Este proyecto demuestra la importancia de validar cada funcionalidad de manera independiente para garantizar un sistema confiable.