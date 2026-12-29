"""For the tests: pieces of work that need nothing of each other, at the same time, each in a process of its own.

    first, second = done([work, other_work])

Each piece is a function with no argument and has a folder of its own to write in. A process is a copy of this one at that moment (fork): what this one has read, it has too,
and what it changes in its memory stays with it. The answers come in the order of the list. What goes wrong in a piece is raised here, with the lines of where it was.
"""
import multiprocessing
import os
import traceback
from multiprocessing.connection import wait


def _run(work, pipe) -> None:
    try:
        said = (True, work())
    except BaseException:  # a SystemExit of a build too: nothing is lost in silence
        said = (False, traceback.format_exc())
    pipe.send(said)
    pipe.close()


def done(pieces: list, at_once: int | None = None) -> list:
    """The answers of all pieces. at_once: how many at a time; the processors of the machine, when nobody says it."""
    fork, answers, running = multiprocessing.get_context("fork"), [None] * len(pieces), {}
    waiting = list(enumerate(pieces))[::-1]
    try:
        while waiting or running:
            while waiting and len(running) < (at_once or os.cpu_count() or 1):
                i, work = waiting.pop()
                here, there = fork.Pipe(duplex=False)
                process = fork.Process(target=_run, args=(work, there))
                process.start()
                there.close()  # so that a process that is killed is an end of the pipe, and not a wait for ever
                running[here] = (i, process)
            for pipe in wait(list(running)):
                i, process = running[pipe]
                try:
                    good, said = pipe.recv()
                except EOFError:
                    good, said = False, "it ended with no answer"
                del running[pipe]
                pipe.close()
                process.join()
                if not good:
                    raise AssertionError(f"piece {i + 1} of {len(pieces)}: {said}")
                answers[i] = said
    finally:
        for _, process in running.values():
            process.terminate()
            process.join()
    return answers
