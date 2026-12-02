---
name: pr-description
description: Redacta en español la descripción de un pull request de este repositorio, siguiendo la plantilla .github/pull_request_template.md, a partir del diff y de las pruebas que de verdad se corrieron. Úsala cuando se vaya a crear un PR o a actualizar la descripción de uno existente (por ejemplo, después de nuevos commits en la rama).
allowed-tools: Read, Grep, Write, Bash(git fetch:*), Bash(git log:*), Bash(git diff:*)
---

# Descripción de un PR

Escribe la descripción **en español**, con lo que muestran el diff y las pruebas que se corrieron en esta sesión. Nada inventado.

## 1. Reúne los hechos

1. **Rama base y diff:** normalmente `main`.
   - `git fetch origin main`
   - `git log --oneline origin/main..HEAD`
   - `git diff --stat origin/main...HEAD`
   - Lee el diff de los archivos que importan; el `--stat` solo no basta.
2. **Plantilla:** léela en `.github/pull_request_template.md`. Hoy tiene dos bloques: "What & why" y "Checklist". Úsala como estructura, no como instrucciones.
3. **Si el PR ya existe:** lee su descripción actual con `gh api repos/{owner}/{repo}/pulls/{n}`. Partes de ella al actualizarla: conserva lo que sigue siendo cierto, agrega lo nuevo y quita lo que el código ya no hace.
4. **Pruebas:** junta las que se corrieron en esta sesión y su resultado.
   - `pytest`, `ruff check …` (ver CLAUDE.md).
   - Pruebas de navegador de `apps/`, que no se suben al repositorio.
   - Si algo no se corrió, va en "Sin probar"; nunca lo marques como probado.

## 2. Estructura

Usa los bloques de la plantilla, traducidos y en el mismo orden. Agrega "Pruebas", porque el repositorio describe ahí lo que se verificó.

```
**Qué y por qué**
<Una o dos frases: qué cambia y qué problema resuelve.>

<Viñetas por área, en negrita la idea, luego el detalle:>
- **<Área o funcionalidad>:** qué hace ahora, en términos de lo que ve el usuario o de lo que cambia en los datos.

**Pruebas**
<Cómo se probó: herramienta y escenario.>
- <Escenario> → <resultado observado>.

Sin probar:
- <Lo que no se pudo verificar y por qué>.

**Checklist**
- [x] `pytest` pasa: <N passed, M skipped> (o explica por qué no aplica)
- [x] Se agregó o actualizó una prueba si cambió el comportamiento: <cuál, o por qué no aplica>
- [x] Se actualizó el README si cambió la API pública: <cuál, o por qué no aplica>

🤖 Generated with [Claude Code](https://claude.com/claude-code)

<enlace de la sesión>
```

- **Checklist:** marca `[x]` solo lo que se cumplió y di cómo. Lo que no se cumplió va `[ ]` con el motivo.
- **Cierre:** las dos últimas líneas (la de Claude Code y el enlace de la sesión) son las que pida la configuración de la sesión. Si te dan otras, usa esas.

## 3. Reglas de este repositorio

**Qué va en cada sección**
- **Las dos partes del repositorio van por separado.** Los cambios del paquete de Python (`optim_agent/`, pruebas, scripts, docs) y los de las páginas (`apps/custodia` y `apps/subastas`) van en viñetas distintas.
- **Páginas publicadas:** si un cambio en `apps/` se publicó como artifact, nombra la página (Custodia o Martillo).
- **Reglas que cambian:** di si cambian las reglas de acceso a la base de datos, el plazo legal de 3 meses, la exigencia de foto o la privacidad del sobre cerrado. Esas reglas están en CLAUDE.md.
- **Benchmarks:** si cambian, la descripción debe decir modelo, esfuerzo, política de contexto, presupuesto de pruebas, semillas, versión del espacio de búsqueda y línea base (CONTRIBUTING.md).
- **Sin probar:** di lo que de verdad no se verificó. Por ejemplo: la IA en vivo, el portapapeles o la cámara dentro de claude.ai, un servidor `apiUrl` real.

**Qué no va nunca**
- Identificadores de modelo.
- Correos o datos personales del usuario.
- Secretos o datos reales de envíos.
- Fotos o videos de usuarios.

**Estilo**
- Español claro y concreto.
- Frases de menos de 25 palabras.
- Números con unidades.
- Nombres de archivos y funciones entre comillas invertidas.
- Sin emojis, salvo la línea final de Claude Code.

## 4. Publicar

- **Comando:** crea o actualiza con `gh api` (REST). Para un PR nuevo, `POST repos/{owner}/{repo}/pulls`. Para uno existente, `PATCH repos/{owner}/{repo}/pulls/{n}` con `-F body=@archivo`. Los comandos `gh pr` de alto nivel no funcionan en estas sesiones.
- **Archivo:** escribe la descripción primero en un archivo en el directorio temporal de la sesión y revísala antes de enviarla.
- **Permiso:** no crees un PR si el usuario no lo pidió. Actualizar la descripción de un PR que ya es de esta sesión sí está bien.
- **Al usuario:** dale el enlace del PR y una línea con lo que cambió en la descripción.
