import ast
import operator
import random


RESET = "\033[0m"
BOLD = "\033[1m"
CYAN = "\033[96m"
GREEN = "\033[92m"
YELLOW = "\033[93m"
RED = "\033[91m"
GRAY = "\033[90m"


operators = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.Pow: operator.pow,
    ast.Mod: operator.mod,
}


def calculate(node):

    if isinstance(node, ast.Expression):
        return calculate(node.body)

   
    if isinstance(node, ast.Constant):

        if isinstance(node.value, (int, float)):
            return node.value

        raise ValueError("Invalid number")

   
    if isinstance(node, ast.UnaryOp):

        value = calculate(node.operand)

        if isinstance(node.op, ast.USub):
            return -value

        if isinstance(node.op, ast.UAdd):
            return value

        raise ValueError("Invalid operation")

    
    if isinstance(node, ast.BinOp):

        left = calculate(node.left)
        right = calculate(node.right)

        operation = operators.get(type(node.op))

        if operation is None:
            raise ValueError("Invalid operator")

        if isinstance(node.op, ast.Div) and right == 0:
            raise ZeroDivisionError

        return operation(left, right)

    raise ValueError("Invalid expression")


def solve(expression):

    tree = ast.parse(expression, mode="eval")

    return calculate(tree)


funny_messages = {
    "simple": [
        "You could have calculated this one yourself.",
        "Did you really need a calculator for this?",
        "Is your brain still on? Try using it a little!",
        "I was ready to retire for this calculation.",
        "This wasn't exactly heavy-duty math!"
    ],

    "big": [
        "Well, this one was actually worth using me for.",
        "Finally, a proper calculation!",
        "This one is acceptable.",
        "Good, you're slowly starting to put me to work.",
    ],

    "zero": [
        "The result is zero. Nothing. Nada. Nothing.",
        "Zero! Nice try...",
        "Well, all our effort resulted in nothing!"
    ]
}


math_facts = {

    0: [
        "Did you know that zero is the only number that is neither positive nor negative?",
        "Did you know that any number multiplied by zero equals zero?",
        "Did you know that zero plays a fundamental role in number systems and computing?"
    ],

    1: [
        "Did you know that any number multiplied by 1 remains unchanged?",
        "Did you know that 1 is the smallest positive natural number?",
        "Did you know that 1 is not a prime number?"
    ],

    2: [
        "Did you know that 2 is the only even prime number?",
        "Did you know that 2 is the smallest prime number?",
        "Did you know that every even number is divisible by 2?"
    ],

    3: [
        "Did you know that a triangle has 3 sides?",
        "Did you know that 3 is the smallest odd prime number?"
    ],

    4: [
        "Did you know that 4 is the first composite number?",
        "Did you know that 4 is a perfect square because 2 × 2 equals 4?"
    ],

    10: [
        "Did you know that our commonly used number system is based on 10?",
        "Did you know that 10 is the product of 2 and 5?"
    ],

    42: [
        "Did you know that 42 is famously known as the answer to the ultimate question in The Hitchhiker's Guide to the Galaxy?",
        "Did you know that 42 is a composite number and is divisible by 2, 3, 6, 7, and 14?"
    ],

    50: [
        "Did you know that 50 percent means exactly half of a quantity?",
        "Did you know that 50 is an even number and the sum of its positive divisors is 93?"
    ],

    75: [
        "Did you know that 75% is equal to three-quarters of a quantity?",
        "Did you know that 75 is divisible by 3, 5, 15, and 25?"
    ],

    100: [
        "Did you know that 100 is a perfect square because 10 × 10 equals 100?",
        "Did you know that 100% represents the entire amount?",
        "Did you know that 100 in decimal is 1100100 in binary?"
    ],

    256: [
        "Did you know that 256 is equal to 2 to the power of 8?",
        "Did you know that an unsigned byte can represent 256 different values because 2⁸ equals 256?"
    ],

    1024: [
        "Did you know that 1024 is equal to 2 to the power of 10?",
        "Did you know that 1024 is a very important number in computer science?"
    ]
}

science_facts = [

    "Did you know that the human heart typically beats around 100,000 times per day?",

    "Did you know that sunlight takes about 8 minutes and 20 seconds to reach Earth?",

    "Did you know that an octopus has three hearts?",

    "Did you know that the surface of the Sun has a temperature of about 5,500 degrees Celsius?",

    "Did you know that if the DNA inside a human cell were stretched out, it would be roughly a couple of meters long?",

    "Did you know that a giraffe's tongue can be around 45 to 50 centimeters long?",

    "Did you know that lightning can produce temperatures several times hotter than the surface of the Sun?",

    "Did you know that water boils at 100 degrees Celsius under standard atmospheric pressure?",

    "Did you know that the human body is made up of trillions of cells?"
]


computer_facts = [

    "Did you know that one byte is typically made up of 8 bits?",

    "Did you know that 256 is equal to 2 to the power of 8?",

    "Did you know that CPU stands for Central Processing Unit?",

    "Did you know that the binary number system uses only two digits: 0 and 1?",

    "Did you know that the first electronic computers were much larger than modern computers?",

    "Did you know that Python is widely used in artificial intelligence, data science, and bioinformatics?"
]

def get_fact(result):


    if isinstance(result, (int, float)) and result == int(result):

        number = int(result)

       
        if number in math_facts:
            return random.choice(math_facts[number])


    if result == 75:
        return random.choice([
            "Did you know that 75% is exactly three-quarters of a quantity?",
            "Did you know that 75% is equal to 0.75 of a quantity?",
            "Did you know that 75% is three times 25%?"
        ])

    if result == 50:
        return random.choice([
            "Did you know that 50% is exactly equal to one-half?",
            "Did you know that 50% + 50% equals 100%?"
        ])

   
    math_fact_list = []

    for facts in math_facts.values():
        math_fact_list.extend(facts)

    
    all_facts = (
        math_fact_list
        + science_facts
        + computer_facts
    )

    return random.choice(all_facts)




def get_funny_comment(expression, result):

    
    try:

        numbers = [
            float(x)
            for x in expression.replace(
                "+", " "
            ).replace(
                "-", " "
            ).replace(
                "*", " "
            ).replace(
                "/", " "
            ).split()
            if x.replace(".", "", 1).isdigit()
        ]

        if numbers and all(number < 12 for number in numbers):

            if "+" in expression:
                return random.choice(
                    funny_messages["simple"]
                )

            if "-" in expression:
                return random.choice(
                    funny_messages["simple"]
                )

            if "*" in expression and all(
                number < 10 for number in numbers
            ):
                return random.choice(
                    funny_messages["simple"]
                )

    except:
        pass

    if result == 0:
        return random.choice(
            funny_messages["zero"]
        )

    return None
