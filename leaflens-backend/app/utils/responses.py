from flask import jsonify


def success(data=None, message=None, status=200):
    body = {"success": True}
    if message is not None:
        body["message"] = message
    if data is not None:
        body["data"] = data
    return jsonify(body), status


def error(message, status=400, errors=None, code=None):
    body = {"success": False, "message": message}
    if errors is not None:
        body["errors"] = errors
    if code is not None:
        body["code"] = code
    return jsonify(body), status
