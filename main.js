import fs from "fs-extra";
import path from "path";
import iconv from "iconv-lite";
import chardet from "chardet";

const INPUT_DIR = "./encoded";
const OUTPUT_DIR = "./decoded";

const DIVIDER_CONST = '='

const INPUT_FORMAT_ARGUMENT_KEY = 'input-format'
const OUTPUT_FORMAT_ARGUMENT_KEY = 'output-format'
const SAVE_MODE_ARGUMENT_KEY = 'save-mode'

const SAVE_MODE_ONE_FILE = 'one-file'
const SAVE_MODE_MULTIPLE_FILE = 'multiple-file'

const initialConfig = {
    inputFormat: 'win1251',
    outputFormat: 'utf-8',
    saveMode: SAVE_MODE_MULTIPLE_FILE
}

async function decodeFiles() {
    const config = getConfig(process.argv);

    await fs.ensureDir(OUTPUT_DIR);
    const files = await fs.readdir(INPUT_DIR);

    for (const file of files) {
        const inputPath = path.join(INPUT_DIR, file);
        const outputPath = getOutputPath(config.saveMode);

        try {
            const buffer = await fs.readFile(inputPath);
            const detected = chardet.detect(buffer) || config.inputFormat;

            console.log(`${file} — detected encoding: ${detected}`);

            const decodedText = iconv.decode(buffer, detected);
            await fs.appendFile(outputPath, decodedText, config.outputFormat);

            console.log(`Saved decoded file: ${outputPath}`);
        } catch (err) {
            console.error(`Error processing ${file}:`, err.message);
        }
    }

    console.log("All files decoded!");
}

function getConfig(commandLineArguments) {
    commandLineArguments = commandLineArguments.slice(2)

    if (!commandLineArguments.length) {
        return initialConfig
    }

    const newConfig = {}

    commandLineArguments.forEach(element => {
        const [command, value] = element.split(DIVIDER_CONST)

        if (command === INPUT_FORMAT_ARGUMENT_KEY) {
            newConfig.inputFormat = value
        }
        if (command === OUTPUT_FORMAT_ARGUMENT_KEY) {
            newConfig.outputFormat = value
        }
        if (command === SAVE_MODE_ARGUMENT_KEY) {
            newConfig.saveMode = value
        }
    });

    return newConfig
}

function getOutputPath(saveMode) {
    if (saveMode === SAVE_MODE_ONE_FILE) {
        return path.join(OUTPUT_DIR, 'combined_file.txt')
    }

    return path.join(OUTPUT_DIR, file)
}

decodeFiles()