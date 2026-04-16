export const CppcodeSnippets = {  // Fixed typo: Snipets → Snippets
    cppexp1:`#include <iostream>
using namespace std;

int fibRecursive(int n) {
    if (n <= 1) return n;
    return fibRecursive(n - 1) + fibRecursive(n - 2);
}

void fibIterative(int n) {
    int a = 0, b = 1;
    for (int i = 0; i < n; ++i) {
        cout << a << " ";
        int next = a + b;
        a = b;
        b = next;
    }
    cout << endl;
}

int main() {
    int n;
    cout << "Enter N: ";
    cin >> n;
    cout << "Fibonacci (Iterative): ";
    fibIterative(n);
    cout << "Fibonacci (Recursive): ";
    for (int i = 0; i < n; ++i)
        cout << fibRecursive(i) << " ";
    cout << endl;
    return 0;
}
`,

    cppexp2:`#include <iostream>

int main() {
    char ch;

    std::cout << "Enter a character: ";
    std::cin >> ch;

    // Convert the character to lowercase for easier checking
    ch = tolower(ch);

    switch (ch) {
        case 'a':
        case 'e':
        case 'i':
        case 'o':
        case 'u':
            std::cout << "The character '" << ch << "' is a vowel." << std::endl;
            break;
        case '0':
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6':
        case '7':
        case '8':
        case '9':
            std::cout << "The character '" << ch << "' is a digit." << std::endl;
            break;
        default:
            std::cout << "The character '" << ch << "' is a consonant or another symbol." << std::endl;
            break;
    }

    return 0;
}`,
    cppexp3:`#include <iostream>
using namespace std;

bool isPalindrome(int num) {
    int rev = 0, orig = num;
    while (num > 0) {
        rev = rev * 10 + (num % 10);
        num /= 10;
    }
    return orig == rev;
}

int main() {
    int x;
    cout << "Enter a number: ";
    cin >> x;
    if (isPalindrome(x))
        cout << "Palindrome" << endl;
    else
        cout << "Not Palindrome" << endl;
    return 0;
}
`};