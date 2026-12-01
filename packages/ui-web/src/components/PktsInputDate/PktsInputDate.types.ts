import { PktsInputTextProps } from "../PktsInputText/PktsInputText.types";
import type {
  PktsInputDatePickerTimeSettings,
  PktsInputDatePickerDateSettings,
} from "../PktsInputDatePicker/PktsInputDatePicker.types";

export interface PktsInputDateProps extends PktsInputTextProps {
  type?: "date" | "time" | "datetime" | "daterange";
  timeSettings?: PktsInputDatePickerTimeSettings;
  dateSettings?: PktsInputDatePickerDateSettings;
}
