import { execSync } from 'node:child_process';
import { Parser } from '../src/parser';

const pickle = (expr: string, protocol: number) =>
    Uint8Array.from(
        Buffer.from(
            execSync(
                'python3 -c "import pickle,base64; print(base64.b64encode(pickle.dumps(' +
                    expr +
                    ', protocol=' +
                    protocol +
                    ')).decode())"',
            )
                .toString()
                .trim(),
            'base64',
        ),
    );

describe('signed LONG1/LONG4 integers', () => {
    const parser = new Parser();

    for (const protocol of [2, 3, 4, 5]) {
        it("decodes negative LONG1 values as two's complement (protocol " + protocol + ')', () => {
            expect(parser.parse(pickle('-2**31 - 1', protocol))).toEqual(-2147483649);
            expect(parser.parse(pickle('-10**10', protocol))).toEqual(-10000000000);
            expect(parser.parse(pickle('-(2**62)', protocol))).toEqual(-(2 ** 62));
        });

        it('decodes LONG1 values longer than 8 bytes (protocol ' + protocol + ')', () => {
            expect(parser.parse(pickle('2**63', protocol))).toEqual(9223372036854775808n);
            expect(parser.parse(pickle('2**70', protocol))).toEqual(2n ** 70n);
            expect(parser.parse(pickle('-(2**70)', protocol))).toEqual(-(2n ** 70n));
        });

        it("decodes negative LONG4 values as two's complement (protocol " + protocol + ')', () => {
            expect(parser.parse(pickle('-(1 << 2048)', protocol))).toEqual(-(1n << 2048n));
        });

        it('keeps positive values unchanged (protocol ' + protocol + ')', () => {
            expect(parser.parse(pickle('2**31', protocol))).toEqual(2147483648);
            expect(parser.parse(pickle('1 << 2048', protocol))).toEqual(1n << 2048n);
        });
    }
});
