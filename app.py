from flask import Flask, render_template, request, jsonify

from calculator import solve, get_fact, get_funny_comment


app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/calculate", methods=["POST"])
def calculate_expression():

    data = request.get_json()

    expression = data.get("expression", "").strip()

    if not expression:
        return jsonify({
            "error": "عبارتی وارد نشده است."
        }), 400

 
    expression = expression.replace("^", "**")

    try:

       
        result = solve(expression)

        
        funny_comment = get_funny_comment(
            expression,
            result
        )

        
        fact = get_fact(result)

        return jsonify({
            "result": result,
            "comment": funny_comment,
            "fact": fact
        })

    except ZeroDivisionError:

        return jsonify({
            "error": "تقسیم بر صفر امکان‌پذیر نیست."
        }), 400

    except Exception:

        return jsonify({
            "error": "عبارت واردشده معتبر نیست."
        }), 400


if __name__ == "__main__":
    app.run(debug=True)