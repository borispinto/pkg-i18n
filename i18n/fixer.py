# -*- coding: utf-8 -*-
# SPDX-FileCopyrightText: 2026 ASISNET Computación, CA <proyectos@asisnet.net>
# SPDX-FileCopyrightText: 2026 Boris Pinto <borispinto@gmail.com>
# SPDX-License-Identifier: MIT
# Autor: Boris Pinto <borispinto@gmail.com>
# Contacto Institucional: ASISNET Computación, CA <proyectos@asisnet.net>
# File: i18n/fixer.py

"""
Módulo de desarrollo bajo demanda (carga perezosa) para ordenamiento y aplanado
de archivos JSON de idioma anidados hacia el formato canónico plano desde origen.
No se carga en memoria durante el consumo normal en producción.
"""

import ast
import json
import logging
from pathlib import Path
from typing import Any, Dict, Union

from .engine import is_nested_dictionary

logger = logging.getLogger("i18n.fixer")


def sort_flat_dictionary(data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Ordena un diccionario plano colocando '_language_name' en primera posición (si existe)
    y el resto de las claves ordenadas alfabéticamente.
    """
    sorted_dict: Dict[str, Any] = {}
    if "_language_name" in data:
        sorted_dict["_language_name"] = data["_language_name"]
    for k in sorted(data.keys()):
        if k == "_language_name":
            continue
        sorted_dict[k] = data[k]
    return sorted_dict


def _flatten_legacy_dict(
    d: Dict[str, Any],
    parent_key: str = "",
    sep: str = "."
) -> Dict[str, Any]:
    """
    Aplana un diccionario heredado anidado a notación de puntos (uso exclusivo en desarrollo).
    Desempaqueta la sección heredada '_default' directamente a la raíz y conserva
    metadatos de raíz (ej. '_language_name').
    """
    items: Dict[str, Any] = {}
    for k, v in d.items():
        if not parent_key and k == "_default":
            if isinstance(v, dict):
                items.update(_flatten_legacy_dict(v, "", sep=sep))
            else:
                items[k] = "" if v is None else str(v)
            continue

        if not parent_key and k.startswith("_"):
            items[k] = v
            continue

        new_key = f"{parent_key}{sep}{k}" if parent_key else k
        if isinstance(v, dict):
            items.update(_flatten_legacy_dict(v, new_key, sep=sep))
        else:
            items[new_key] = "" if v is None else str(v)

    return items


def fix_json_file(file_path: Union[str, Path]) -> bool:
    """
    Aplana un archivo .json anidado in-place y lo ordena alfabéticamente.
    Genera una copia de respaldo con exactamente el mismo nombre y extensión `.bak`
    en el mismo directorio (ej. `es.json` -> `es.json.bak`).

    Retorna True si el archivo estaba anidado y fue aplanado; False si ya era plano.
    Lanza FileNotFoundError si el archivo no existe o ValueError si no es un .json válido.
    """
    path = Path(file_path)
    if not path.exists() or not path.is_file():
        raise FileNotFoundError(f"El archivo no existe: {path}")
    if path.suffix.lower() != ".json":
        raise ValueError(f"El archivo debe tener extensión .json: {path}")

    raw_text = path.read_text(encoding="utf-8")
    parsed_as_python = False
    try:
        data = json.loads(raw_text)
    except json.JSONDecodeError as json_err:
        try:
            data = ast.literal_eval(raw_text)
            parsed_as_python = True
        except (SyntaxError, ValueError) as py_err:
            raise ValueError(
                f"El archivo '{path}' no contiene JSON válido ni un literal de diccionario Python válido: {json_err}"
            ) from py_err

    if not isinstance(data, dict):
        raise ValueError(f"El archivo JSON debe contener un objeto diccionario en su raíz: {path}")

    if not parsed_as_python and not is_nested_dictionary(data):
        return False

    flattened = sort_flat_dictionary(_flatten_legacy_dict(data))
    bak_path = path.with_name(f"{path.name}.bak")
    path.replace(bak_path)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(flattened, f, indent=4, ensure_ascii=False)

    logger.warning(
        f"[i18nfix] Diccionario '{path}' aplanado y ordenado alfabéticamente. "
        f"Respaldo original guardado en '{bak_path}'."
    )
    return True
