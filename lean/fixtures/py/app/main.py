import json
import os


def used():
    return os.getcwd()


def never_called():
    value = 1
    return value + 1


print(used())
