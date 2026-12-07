import re

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def validate_email(email):
    return bool(email and EMAIL_RE.match(email.strip()))


def clean_str(value, max_len=255):
    if value is None:
        return ""
    return str(value).strip()[:max_len]


def parse_positive_float(value, field_name):
    try:
        num = float(value)
    except (TypeError, ValueError):
        raise ValueError(f"{field_name} must be a valid number.")
    if num <= 0:
        raise ValueError(f"{field_name} must be greater than zero.")
    return num
